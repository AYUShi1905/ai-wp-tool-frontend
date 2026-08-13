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
    Frontend->>Backend: POST /api/v1/auth/register
    Backend-->>Frontend: 201 Created (User Profile)

    User->>Frontend: Enter Email & Password
    Frontend->>Backend: POST /api/v1/auth/login
    Backend-->>Frontend: 200 OK (access_token + User Profile)
    Note over Frontend: Store access_token in localStorage / secure cookie

    Frontend->>Backend: GET /api/v1/auth/me (Bearer Token)
    Backend-->>Frontend: 200 OK (Current User Profile)
```

---

### 1.1 Register User
- **Method & Route:** `POST /api/v1/auth/register`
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
- **Method & Route:** `POST /api/v1/auth/login`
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
- **Method & Route:** `GET /api/v1/auth/me`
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

## 2. The 2-Step "Add Site" Flow

Adding a site is broken into two streamlined steps to ensure zero configuration guesswork for the user.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant Backend as FastAPI Backend
    participant Server as Remote Host (SSH/FTP)

    Note over Frontend,Backend: STEP 1: Connect & Discover Projects
    User->>Frontend: Enter Host, Username, Password
    Frontend->>Backend: POST /api/v1/sites/discover-projects
    Backend->>Server: Connect (SSH port 22 -> FTP port 21 fallback)
    Backend->>Server: Scan directories for wp-config.php
    Backend-->>Frontend: Return found WP project paths only

    Note over User,Frontend: STEP 2: Pick Project & Save
    Frontend->>User: Display list/dropdown of found WordPress sites
    User->>Frontend: Selects project (e.g. /var/www/html/client-site)
    Frontend->>Backend: POST /api/v1/sites (credentials + selected wp_root_path)
    Backend->>Server: Verify path & check WP-CLI / ACF status
    Backend->>Backend: Encrypt credentials at rest (Fernet)
    Backend-->>Frontend: 201 Created (Saved Site with status badges)
```

---

### Step 1: Discover WordPress Projects on Server
- **Method & Route:** `POST /api/v1/sites/discover-projects`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Verifies server credentials and scans the server to return **ONLY** folders that contain valid WordPress installations (i.e. containing `wp-config.php`). Non-WP directories, system folders, and files are automatically filtered out.

#### Request Body
```json
{
  "host": "192.168.1.50",
  "username": "deploy_user",
  "password": "SecretPassword123",
  "ssh_key": null                     // Optional: pass private key string instead of password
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

#### UI Implementation Tips for Step 1:
1. Show a loading indicator during discovery (connecting and scanning takes ~1-3 seconds).
2. If `discovered_projects.length === 1`, you can pre-select the project in the UI automatically.
3. Render `discovered_projects` as a dropdown or radio button list displaying `folder_name` (with `path` as subtext).

---

### Step 2: Confirm Project & Save Site
- **Method & Route:** `POST /api/v1/sites`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Saves the site to the user's account. The backend encrypts credentials at rest and checks if **WP-CLI** and **ACF (Advanced Custom Fields)** are active.

#### Request Body
```json
{
  "host": "192.168.1.50",
  "username": "deploy_user",
  "password": "SecretPassword123",
  "ssh_key": null,
  "wp_root_path": "/var/www/html/client-store", // Selected from Step 1
  "name": "Client WooCommerce Store",           // Optional (auto-defaults to folder_name)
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
  "wp_cli_available": true,
  "acf_active": true,
  "connection_status": "connected",
  "last_connected_at": "2026-08-13T10:30:00Z",
  "created_at": "2026-08-13T10:30:00Z",
  "updated_at": "2026-08-13T10:30:00Z"
}
```

---

## 3. Site Management Endpoints (CRUD & Health)

### 3.1 List All User Sites
- **Method & Route:** `GET /api/v1/sites`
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
- **Method & Route:** `GET /api/v1/sites/{site_id}`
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
  "wp_cli_available": true,
  "acf_active": true,
  "connection_status": "connected",
  "last_connected_at": "2026-08-13T10:30:00Z",
  "created_at": "2026-08-13T10:30:00Z",
  "updated_at": "2026-08-13T10:30:00Z"
}
```

---

### 3.3 Test / Refresh Site Connection
- **Method & Route:** `POST /api/v1/sites/{site_id}/test-connection`
- **Auth Required:** Yes (`Bearer <token>`)
- **Purpose:** Manually re-test remote connection and update live WP-CLI / ACF status badges.

#### Response (`200 OK - Connected`)
```json
{
  "status": "success",
  "connection_type": "ssh",
  "wp_cli_available": true,
  "acf_active": true,
  "message": "Successfully connected to remote server and verified WordPress installation."
}
```

#### Response (`200 OK - Failed Connection`)
```json
{
  "status": "error",
  "connection_type": "ssh",
  "wp_cli_available": false,
  "acf_active": false,
  "message": "Connection test failed: SSH authentication failed: invalid username, password, or key."
}
```

---

### 3.4 Delete a Connected Site
- **Method & Route:** `DELETE /api/v1/sites/{site_id}`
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

For frontend projects using TypeScript, here are the ready-to-use interfaces:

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

// --- Site Discovery & Creation ---
export interface DiscoveredProject {
  path: string;
  folder_name: string;
}

export interface SiteDiscoverRequest {
  host: string;
  username: string;
  password?: string | null;
  ssh_key?: string | null;
}

export interface SiteDiscoverResponse {
  status: string;
  connection_type: "ssh" | "ftp";
  discovered_projects: DiscoveredProject[];
  message?: string | null;
}

export interface SiteCreateRequest {
  host: string;
  username: string;
  password?: string | null;
  ssh_key?: string | null;
  wp_root_path: string;
  name?: string | null;
  url?: string | null;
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

## 5. Standard Error Responses

When an error occurs, the backend returns a standard FastAPI error payload:

```json
{
  "detail": "Descriptive error message here"
}
```

| HTTP Status | Meaning | Typical Scenario |
| :--- | :--- | :--- |
| `400 Bad Request` | Invalid input or connection failure | Invalid host, missing parameters, or unable to reach server |
| `401 Unauthorized` | Authentication failure | Invalid email/password on login, expired/missing JWT token, or incorrect SSH credentials |
| `404 Not Found` | Resource not found | Site ID does not exist or does not belong to the authenticated user |
| `422 Unprocessable Entity` | Validation error | Missing required fields in JSON body or invalid email format |
