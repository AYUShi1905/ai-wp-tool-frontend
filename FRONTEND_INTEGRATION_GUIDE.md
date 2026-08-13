# Frontend Integration Guide & API Documentation

> **Target Audience:** Frontend Engineers building UI for `ai-wp-tool`  
> **Backend Version:** `v1.0.0`  
> **Base URL Configuration:** `<BACKEND_HOST>/api` (e.g. configured via `process.env.NEXT_PUBLIC_API_URL` or `import.meta.env.VITE_API_URL`)  
> **Interactive Swagger UI:** `<BACKEND_HOST>/docs`

---

## 1. Authentication & Security Workflow

All endpoints except `register` and `login` require a valid JWT Bearer token in the `Authorization` HTTP header:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant Backend as FastAPI Backend

    User->>Frontend: Enter Name, Email & Password
    Frontend->>Backend: POST /v1/auth/register
    Backend-->>Frontend: 201 Created (User Profile)

    User->>Frontend: Enter Email & Password
    Frontend->>Backend: POST /v1/auth/login
    Backend-->>Frontend: 200 OK (access_token + User Profile)
    Note over Frontend: Store access_token in localStorage / secure cookie

    Frontend->>Backend: GET /v1/auth/me (Bearer Token)
    Backend-->>Frontend: 200 OK (Current User Profile)
```

---

### 1.1 Register User
- **Method & Route:** `POST /v1/auth/register`
- **Auth Required:** No

#### Request Body
```json
{
  "full_name": "Sarah Connor",
  "email": "sarah@agency.com",
  "password": "SecurePassword123!",
  "company_name": "Cyberdyne Agency",  // Optional
  "phone_number": "+1234567890"         // Optional
}
```

#### Response (`201 Created`)
```json
{
  "id": "65b1234567890abcdef12345",
  "full_name": "Sarah Connor",
  "email": "sarah@agency.com",
  "company_name": "Cyberdyne Agency",
  "phone_number": "+1234567890",
  "is_active": true,
  "created_at": "2026-08-13T10:00:00Z"
}
```

---

### 1.2 Login User
- **Method & Route:** `POST /v1/auth/login`
- **Auth Required:** No

#### Request Body
```json
{
  "email": "sarah@agency.com",
  "password": "SecurePassword123!"
}
```

#### Response (`200 OK`)
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "65b1234567890abcdef12345",
    "full_name": "Sarah Connor",
    "email": "sarah@agency.com",
    "company_name": "Cyberdyne Agency",
    "phone_number": "+1234567890",
    "is_active": true,
    "created_at": "2026-08-13T10:00:00Z"
  }
}
```

---

### 1.3 Get Current User Profile (`/me`)
- **Method & Route:** `GET /v1/auth/me`
- **Auth Required:** Yes (`Bearer <token>`)

#### Response (`200 OK`)
```json
{
  "id": "65b1234567890abcdef12345",
  "full_name": "Sarah Connor",
  "email": "sarah@agency.com",
  "company_name": "Cyberdyne Agency",
  "phone_number": "+1234567890",
  "is_active": true,
  "created_at": "2026-08-13T10:00:00Z"
}
```

---

### 1.4 Update Current User Profile
- **Method & Route:** `PUT /v1/auth/me`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Update profile details (full name, company name, phone number) or change password.

#### Request Body (All fields optional)
```json
{
  "full_name": "Sarah Connor",
  "company_name": "Resistance Inc",
  "phone_number": "+9876543210",
  "password": "NewSecretPassword123!" // Optional new password
}
```

#### Response (`200 OK`)
```json
{
  "id": "65b1234567890abcdef12345",
  "full_name": "Sarah Connor",
  "email": "sarah@agency.com",
  "company_name": "Resistance Inc",
  "phone_number": "+9876543210",
  "is_active": true,
  "created_at": "2026-08-13T10:00:00Z"
}
```

---


## 2. The 3-Step "Add Site" Wizard Flow

Adding a site is structured as a 3-step wizard that auto-discovers projects and themes directly on the remote server:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant Backend as FastAPI Backend
    participant Server as Remote Server

    Note over Frontend,Backend: STEP 1: Discover WordPress Projects
    User->>Frontend: Enter Host, Username, Password (optional Port)
    Frontend->>Backend: POST /v1/sites/discover-projects
    Backend->>Server: Connect (SSH -> FTP fallback) & scan for wp-config.php
    Backend-->>Frontend: Return list of WordPress projects

    Note over Frontend,Backend: STEP 2: Discover Themes for Selected Project
    User->>Frontend: Selects Project (e.g. /var/www/html/store)
    Frontend->>Backend: POST /v1/sites/discover-themes
    Backend->>Server: Scan wp-content/themes/ in that folder
    Backend-->>Frontend: Return list of installed themes + active theme

    Note over Frontend,Backend: STEP 3: Confirm Theme & Save Site
    User->>Frontend: Picks Target Theme (defaults to active theme)
    Frontend->>Backend: POST /v1/sites (credentials + project + target_theme)
    Backend->>Backend: Encrypt credentials at rest (Fernet) & save to DB
    Backend-->>Frontend: 201 Created (Saved Site)
```

---

### Step 1: Discover WordPress Projects on Server
- **Method & Route:** `POST /v1/sites/discover-projects`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Verifies server credentials and scans the server to return **ONLY** folders that contain valid WordPress installations (i.e. containing `wp-config.php`).

#### Request Body
```json
{
  "host": "192.168.1.50",
  "username": "deploy_user",
  "password": "SecretPassword123",
  "ssh_key": null,                    // Optional: pass private key string instead of password
  "port": null                        // Optional: defaults to 22 (SSH) or 21 (FTP)
}
```

#### Response (`200 OK`)
```json
{
  "status": "success",
  "connection_type": "ssh",           // "ssh" or "ftp"
  "discovered_projects": [
    {
      "path": "/var/www/html/client-store",
      "folder_name": "client-store"
    },
    {
      "path": "/var/www/html/staging-blog",
      "folder_name": "staging-blog"
    }
  ],
  "message": "Found 2 WordPress project(s) via SSH."
}
```

---

### Step 2: Discover Installed Themes for Selected Project
- **Method & Route:** `POST /v1/sites/discover-themes`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Scans `{wp_root_path}/wp-content/themes/` in the chosen project folder and returns all installed themes along with which one is currently active in WordPress.

#### Request Body
```json
{
  "host": "192.168.1.50",
  "username": "deploy_user",
  "password": "SecretPassword123",
  "ssh_key": null,
  "port": null,
  "wp_root_path": "/var/www/html/client-store"
}
```

#### Response (`200 OK`)
```json
{
  "status": "success",
  "active_theme": "astra-child",
  "themes": [
    {
      "name": "Astra Child",
      "slug": "astra-child",
      "path": "wp-content/themes/astra-child",
      "is_active": true
    },
    {
      "name": "Astra",
      "slug": "astra",
      "path": "wp-content/themes/astra",
      "is_active": false
    },
    {
      "name": "Twenty Twenty-Four",
      "slug": "twentytwentyfour",
      "path": "wp-content/themes/twentytwentyfour",
      "is_active": false
    }
  ],
  "message": "Discovered 3 theme(s). Active theme: astra-child"
}
```

#### UI Implementation Tips for Step 2:
1. Pre-select the theme where `is_active === true`.
2. Display a tag/badge `Active` on the active theme so users easily identify their live theme.
3. Allow users to select a child theme or custom theme as their target deployment folder.

---

### Step 3: Confirm & Save Site
- **Method & Route:** `POST /v1/sites`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Saves the verified site and target deployment theme to the database.

#### Request Body
```json
{
  "host": "192.168.1.50",
  "username": "deploy_user",
  "password": "SecretPassword123",
  "ssh_key": null,
  "port": null,
  "wp_root_path": "/var/www/html/client-store",
  "target_theme": "astra-child",                // Selected target theme
  "name": "Client WooCommerce Store",           // Optional (auto-defaults to folder name or host)
  "url": "https://clientstore.com"              // Optional public URL
}
```

#### Response (`201 Created`)
```json
{
  "id": "65b9999999999abcdef99999",
  "user_id": "65b1234567890abcdef12345",
  "name": "Client WooCommerce Store",
  "url": "https://clientstore.com",
  "connection_type": "ssh",
  "host": "192.168.1.50",
  "port": 22,
  "username": "deploy_user",
  "auth_method": "password",
  "wp_root_path": "/var/www/html/client-store",
  "target_theme": "astra-child",
  "target_theme_path": "wp-content/themes/astra-child",
  "wp_cli_available": true,
  "acf_active": true,
  "connection_status": "connected",
  "last_connected_at": "2026-08-13T10:30:00Z",
  "created_at": "2026-08-13T10:30:00Z",
  "updated_at": "2026-08-13T10:30:00Z"
}
```

---

## 3. Site Management Endpoints (CRUD & Theme Switching)

### 3.1 List All User Sites
- **Method & Route:** `GET /v1/sites`
- **Auth Required:** Yes (`Bearer <token>`)

#### Response (`200 OK`)
```json
[
  {
    "id": "65b9999999999abcdef99999",
    "user_id": "65b1234567890abcdef12345",
    "name": "Client WooCommerce Store",
    "url": "https://clientstore.com",
    "connection_type": "ssh",
    "host": "192.168.1.50",
    "port": 22,
    "username": "deploy_user",
    "auth_method": "password",
    "wp_root_path": "/var/www/html/client-store",
    "target_theme": "astra-child",
    "target_theme_path": "wp-content/themes/astra-child",
    "wp_cli_available": true,
    "acf_active": true,
    "connection_status": "connected",
    "last_connected_at": "2026-08-13T10:30:00Z",
    "created_at": "2026-08-13T10:30:00Z",
    "updated_at": "2026-08-13T10:30:00Z"
  }
]
```

---

### 3.2 Get Single Site Details
- **Method & Route:** `GET /v1/sites/{site_id}`
- **Auth Required:** Yes (`Bearer <token>`)

#### Response (`200 OK`)
```json
{
  "id": "65b9999999999abcdef99999",
  "user_id": "65b1234567890abcdef12345",
  "name": "Client WooCommerce Store",
  "url": "https://clientstore.com",
  "connection_type": "ssh",
  "host": "192.168.1.50",
  "port": 22,
  "username": "deploy_user",
  "auth_method": "password",
  "wp_root_path": "/var/www/html/client-store",
  "target_theme": "astra-child",
  "target_theme_path": "wp-content/themes/astra-child",
  "wp_cli_available": true,
  "acf_active": true,
  "connection_status": "connected",
  "last_connected_at": "2026-08-13T10:30:00Z",
  "created_at": "2026-08-13T10:30:00Z",
  "updated_at": "2026-08-13T10:30:00Z"
}
```

---

### 3.3 Update Site Details & Credentials
- **Method & Route:** `PUT /v1/sites/{site_id}`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Update site display name, URL, target theme, WordPress root path, or rotated server credentials. If credentials or paths are modified, connection health is automatically re-verified.

#### Request Body (All fields optional)
```json
{
  "name": "Updated Client Store",
  "url": "https://newdomain.com",
  "host": "192.168.1.55",
  "username": "deploy_user",
  "password": "NewSecretPassword123",
  "ssh_key": null,
  "port": 22,
  "wp_root_path": "/var/www/html/new-store-folder",
  "target_theme": "astra-child"
}
```

#### Response (`200 OK`)
```json
{
  "id": "65b9999999999abcdef99999",
  "user_id": "65b1234567890abcdef12345",
  "name": "Updated Client Store",
  "url": "https://newdomain.com",
  "connection_type": "ssh",
  "host": "192.168.1.55",
  "port": 22,
  "username": "deploy_user",
  "auth_method": "password",
  "wp_root_path": "/var/www/html/new-store-folder",
  "target_theme": "astra-child",
  "target_theme_path": "wp-content/themes/astra-child",
  "wp_cli_available": true,
  "acf_active": true,
  "connection_status": "connected",
  "last_connected_at": "2026-08-13T10:45:00Z",
  "created_at": "2026-08-13T10:30:00Z",
  "updated_at": "2026-08-13T10:45:00Z"
}
```

---

### 3.4 Re-discover Projects on Existing Site Server
- **Method & Route:** `GET /v1/sites/{site_id}/discover-projects`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Uses the saved credentials on file to re-scan the remote server for WordPress projects (used when changing project folder in UI).

#### Response (`200 OK`)
```json
{
  "status": "success",
  "connection_type": "ssh",
  "discovered_projects": [
    {
      "path": "/var/www/html/client-store",
      "folder_name": "client-store"
    },
    {
      "path": "/var/www/html/new-store-folder",
      "folder_name": "new-store-folder"
    }
  ],
  "message": "Found 2 WordPress project(s) via SSH."
}
```

---

### 3.5 Get Live Themes for an Existing Site

- **Method & Route:** `GET /v1/sites/{site_id}/themes`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Fetches the fresh list of installed themes directly from the remote server for an already-connected site.

#### Response (`200 OK`)
```json
{
  "status": "success",
  "active_theme": "astra-child",
  "themes": [
    {
      "name": "Astra Child",
      "slug": "astra-child",
      "path": "wp-content/themes/astra-child",
      "is_active": true
    },
    {
      "name": "Astra",
      "slug": "astra",
      "path": "wp-content/themes/astra",
      "is_active": false
    }
  ],
  "message": "Discovered 2 theme(s). Active theme: astra-child"
}
```

---

### 3.6 Switch / Set Deployment Target Theme
- **Method & Route:** `PUT /v1/sites/{site_id}/target-theme`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Switch the target theme where sections, templates, and ACF fields will be deployed.

#### Request Body
```json
{
  "target_theme": "astra-child"
}
```

#### Response (`200 OK`)
```json
{
  "id": "65b9999999999abcdef99999",
  "user_id": "65b1234567890abcdef12345",
  "name": "Client WooCommerce Store",
  "target_theme": "astra-child",
  "target_theme_path": "wp-content/themes/astra-child",
  "updated_at": "2026-08-13T10:35:00Z"
}
```

---

### 3.7 Test / Refresh Site Connection
- **Method & Route:** `POST /v1/sites/{site_id}/test-connection`
- **Auth Required:** Yes (`Bearer <token>`)

#### Response (`200 OK`)
```json
{
  "status": "success",
  "connection_type": "ssh",
  "wp_cli_available": true,
  "acf_active": true,
  "message": "Successfully connected to remote server and verified WordPress installation."
}
```

---

### 3.8 Delete a Connected Site

- **Method & Route:** `DELETE /v1/sites/{site_id}`
- **Auth Required:** Yes (`Bearer <token>`)

#### Response (`200 OK`)
```json
{
  "status": "success",
  "message": "Site deleted successfully."
}
```

---

## 4. TypeScript Type Definitions

```typescript
// --- Authentication ---
export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  company_name?: string | null;
  phone_number?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

// --- Step 1: Projects ---
export interface DiscoveredProject {
  path: string;
  folder_name: string;
}

export interface SiteDiscoverRequest {
  host: string;
  username: string;
  password?: string | null;
  ssh_key?: string | null;
  port?: number | null;
}

export interface SiteDiscoverResponse {
  status: string;
  connection_type: "ssh" | "ftp";
  discovered_projects: DiscoveredProject[];
  message?: string | null;
}

// --- Step 2: Themes ---
export interface DiscoveredTheme {
  name: string;
  slug: string;
  path: string;
  is_active: boolean;
}

export interface SiteDiscoverThemesRequest {
  host: string;
  username: string;
  password?: string | null;
  ssh_key?: string | null;
  port?: number | null;
  wp_root_path: string;
}

export interface SiteDiscoverThemesResponse {
  status: string;
  active_theme?: string | null;
  themes: DiscoveredTheme[];
  message?: string | null;
}

// --- Step 3: Site Creation & Models ---
export interface SiteCreateRequest {
  host: string;
  username: string;
  password?: string | null;
  ssh_key?: string | null;
  port?: number | null;
  wp_root_path: string;
  target_theme?: string | null;
  name?: string | null;
  url?: string | null;
}

export interface SetTargetThemeRequest {
  target_theme: string;
}

export interface Site {
  id: string;
  user_id: string;
  name: string;
  url?: string | null;
  connection_type: "ssh" | "ftp";
  host: string;
  port: number;
  username: string;
  auth_method: "password" | "ssh_key";
  wp_root_path: string;
  target_theme?: string | null;
  target_theme_path?: string | null;
  wp_cli_available: boolean;
  acf_active: boolean;
  connection_status: "connected" | "failed" | "untested";
  last_connected_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteTestConnectionResponse {
  status: "success" | "error";
  connection_type: string;
  wp_cli_available: boolean;
  acf_active: boolean;
  message: string;
}
```

---

## 5. Standard Error Handling Reference

FastAPI error structure:
```json
{
  "detail": "Descriptive error message"
}
```

| HTTP Status | Scenario |
| :--- | :--- |
| `400 Bad Request` | Connection failure, invalid server address, or invalid ID format |
| `401 Unauthorized` | Invalid login credentials, expired token, or server auth failure |
| `404 Not Found` | Site or requested resource does not exist for the current user |
| `422 Unprocessable Entity` | Schema validation error (e.g. invalid email format) |
