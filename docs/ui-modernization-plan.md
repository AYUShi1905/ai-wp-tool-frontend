# UI Modernization & Design System Plan
**Project:** AI WP Tool Frontend  
**Scope:** Modernizing and standardizing the UI/UX across all 4 primary pages while strictly preserving existing architecture, business logic, routes, and behavior.

---

## 1. Project Overview & Guiding Principles

### Tech Stack
* **Framework:** React 18
* **Build Tool:** Vite 5
* **Styling:** Tailwind CSS v3
* **Routing:** React Router v7
* **Icons:** Lucide React
* **Language:** JavaScript (JSX)

### Core Requirement & Invariants
* **Zero Disruption to Functionality:** Keep all API endpoints, auth handling, routing, state management (`SiteContext`, `AuthContext`), form validation, SSH/FTP workflows, and chat attachments 100% intact.
* **Refinement, Not Reinvention:** Maintain recognizable page layouts and information architecture while bringing visual polish to production SaaS standards.
* **No AI/Vibe-Coded Gimmicks:** Avoid overused neon accents, excessive glassmorphism, heavy gradient text, and icon-stuffed bento boxes.
* **Dual Theme Architecture:** First-class, intentional **Light Mode** and **Dark Mode** support where neither feels like an afterthought.

---

## 2. Design System & Token Specifications

### 2.1 Color Palette & Semantic Roles (Enterprise Cobalt & Deep Navy)

We establish a cohesive color palette designed for high legibility, accessibility, and elegance across both themes.

| Role | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| **App Background** | `#F8FAFC` (`slate-50`) | `#0A0E1A` (Deep Obsidian Navy) | Base viewport background |
| **Surface / Sidebar** | `#FFFFFF` (`white`) | `#111827` (Navy-Slate Surface) | Main sidebar, navigation header |
| **Card / Panel** | `#FFFFFF` (`white`) / `#F1F5F9` | `#192237` (Rich Navy Card) | Content containers, form sections |
| **Border Subtle** | `#E2E8F0` (`slate-200`) | `#25324E` (Crisp Navy-Slate Border) | Grid dividers, card outlines |
| **Border Strong** | `#CBD5E1` (`slate-300`) | `#3B4D72` (Strong Navy Border) | Input borders, active outlines |
| **Text Primary** | `#0F172A` (`slate-900`) | `#F8FAFC` (`slate-50`) | Main headings, primary content |
| **Text Secondary** | `#475569` (`slate-600`) | `#8899B5` (`dark:muted`) | Descriptions, subtext, labels |
| **Text Muted** | `#94A3B8` (`slate-400`) | `#64748B` (`slate-500`) | Timestamps, placeholder hints |
| **Primary Brand** | `#2563EB` (`cobalt-600`) | `#3B82F6` (`cobalt-500`) | Key CTAs, active highlights |
| **Primary Hover** | `#1D4ED8` (`cobalt-700`) | `#2563EB` (`cobalt-600`) | Button hover states |
| **Brand Subtle** | `#EFF6FF` (`cobalt-50`) | `rgba(59,130,246,0.14)` | Active menu item backgrounds |
| **Success / Green** | `#10B981` (`emerald-500`) | `#34D399` (`emerald-400`) | Connected status, passed checks |
| **Warning / Amber** | `#F59E0B` (`amber-500`) | `#FBBF24` (`amber-400`) | Disconnected state, warnings |
| **Danger / Red** | `#EF4444` (`red-500`) | `#F87171` (`red-400`) | Delete/remove actions, error alerts |

---

### 2.2 Typography Hierarchy

Standardized typographic scale based on `Inter` with intentional letter-spacing (tracking) and line-heights:

* **Display / Hero Titles:** `text-2xl` to `text-3xl` / `font-bold` / `tracking-tight` (e.g., Auth hero, Page main header)
* **Section Headings:** `text-base` / `font-semibold` / `text-slate-900 dark:text-slate-100`
* **Card Titles / Subheadings:** `text-sm` / `font-semibold`
* **Body / Messages:** `text-sm` / `leading-relaxed` / `text-slate-700 dark:text-slate-200`
* **Input Text & Controls:** `text-sm` / `font-medium`
* **Labels & Section Overlines:** `text-[11px]` / `font-bold` / `uppercase` / `tracking-wider` / `text-slate-500 dark:text-slate-400`
* **Monospace / Code / Paths:** `font-mono` / `text-xs` (e.g., server host, directory paths, code blocks)
* **Badges & Footers:** `text-[10px]` / `font-medium`

---

### 2.3 Spacing Rhythm & Layout Grid

* **Base Spacing Unit:** Multiples of 4px / 8px (`gap-2`, `gap-3`, `gap-4`, `gap-6`).
* **Page Padding:** `p-4 sm:p-6 lg:p-8` for smooth responsive adaptation.
* **Card Padding:** `p-4 sm:p-5` for standard cards; `p-6` for larger settings blocks.
* **Component Heights:**
  * Standard buttons & text inputs: `h-10` (40px) or `py-2.5 px-4`.
  * Compact buttons (table/header actions): `h-8` or `h-9` (`py-1.5 px-3`).
  * Large Hero buttons: `h-11` (`py-3 px-6`).
* **Corner Radius:** Standardized `rounded-xl` (12px) for inputs/buttons; `rounded-2xl` (16px) for cards and modals.

---

### 2.4 Component Design Standards

#### Buttons
1. **Primary Button:** Solid brand blue background (`bg-blue-600 hover:bg-blue-700 text-white shadow-xs font-semibold rounded-xl`).
2. **Secondary / Outline Button:** Neutral background with border (`bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700`).
3. **Subtle / Ghost Button:** Transparent background, subtle hover fill (`text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800`).
4. **Destructive / Danger Button:** Subtle red outline or solid red (`bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50 hover:bg-red-600 hover:text-white`).

#### Inputs & Forms
* Uniform height, rounded-xl styling, crisp border (`border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50`).
* High-contrast placeholder text (`placeholder-slate-400 dark:placeholder-slate-500`).
* Subtle hover state (`hover:border-slate-300 dark:hover:border-slate-600`).

#### Cards & Surfaces
* Clean single-level or dual-level elevation (`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs`).
* No heavy drop shadows or excessive borders.

#### Status Badges & Pills
* Status indicators structured with soft background tint + crisp text + subtle border:
  * **Connected / Active:** `bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50`
  * **Disconnected / Paused:** `bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/50`
  * **Feature Pill (WP-CLI / ACF):** `bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700`

---

## 3. Step-by-Step Implementation Phases

```
┌─────────────────────────────────────────────────────────────┐
│ Phase 1: Theme & Design System Foundation                   │
│ • Tailwind darkMode: 'class' & extended semantic color keys │
│ • Lightweight ThemeContext & persistent toggle (Light/Dark) │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Phase 2: App Layout & Global Navigation Shell               │
│ • ChatHeader (with Theme Switcher & clean responsive breadcrumb)
│ • SidebarLayout (chat list, mobile drawer, profile footer)  │
│ • SiteSelectorDropdown (smooth status indicators & actions) │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Phase 3: AI Chat Workspace                                  │
│ • MessageList & empty state illustrations                   │
│ • MessageItem (markdown styling, bubbles, copy code block)  │
│ • ChatInput & ImageAttachmentPreview (Read-only banner)     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Phase 4: Site Operations Center & Modals                    │
│ • SiteManagementPage (spec grid, responsive form actions)   │
│ • SiteManagementModal & AddSiteModal                        │
│ • SiteActionConfirmModal (approval for Disconnect/Delete)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Phase 5: Authentication & Profile Pages                     │
│ • AuthPage, SignInForm, SignUpForm                          │
│ • ProfilePage (account overview & security credentials)     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Phase 6: Responsive Audit, Build Validation & Polish        │
│ • Mobile layout checks (320px, 375px, 768px, 1024px, 1440px)│
│ • Production build verification (npm run build)             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Detailed Breakdown by Phase

### Phase 1: Foundation (Theme & Tokens)
1. Configure `tailwind.config.js`:
   - Set `darkMode: 'class'`.
   - Extend semantic color keys (`bg`, `surface`, `card`, `border`, `text`, `brand`, etc.).
2. Create `src/context/ThemeContext.jsx`:
   - Manages `'light'` vs `'dark'` theme with `localStorage` persistence and system preference fallback.
   - Adds/removes the `.dark` class on `document.documentElement`.
3. Update `src/styles/index.css`:
   - Define clean scrollbar styling for both light and dark modes.
   - Set global body transition and smooth typography rendering.

### Phase 2: App Navigation Shell
1. Refine `ChatHeader.jsx`:
   - Integrate theme switcher button (Sun / Moon icon).
   - Ensure clean breadcrumb scaling and mobile menu toggle responsiveness.
2. Refine `SidebarLayout.jsx`:
   - Style recent chat cards with high-contrast active highlights in light/dark.
   - Smooth mobile slide-out backdrop and clean profile footer.
3. Refine `SiteSelectorDropdown.jsx`:
   - Dual-theme dropdown panel with clean borders, status dots, and action buttons.

### Phase 3: Chat Interface
1. Refine `MessageList.jsx`:
   - Clean empty state card with modern icon illustration.
2. Refine `MessageItem.jsx`:
   - Polished message bubbles (User bubble: rich brand blue; Assistant bubble: crisp surface card with clear borders).
   - Improve code block formatting and inline code styling.
3. Refine `ChatInput.jsx`:
   - Interactive input container with light/dark borders and focus rings.
   - Beautiful Read-Only banner with inline "Reconnect Site" CTA when disconnected.

### Phase 4: Site Operations Center
1. Refine `SiteManagementPage.jsx`:
   - Specification cards with subtle border and distinct category icons.
   - Editable server configuration form with responsive 2-column layout.
   - Action buttons (Disconnect, Reconnect, Remove Site, Save Settings).
2. Refine `AddSiteModal.jsx` & `SiteManagementModal.jsx`:
   - Multi-step connection flow with clean step indicators and responsive form inputs.
3. Refine `SiteActionConfirmModal.jsx`:
   - Approval modal for Disconnect (amber) and Delete (red) with light/dark support.

### Phase 5: Auth & Profile Pages
1. Refine `AuthPage.jsx`:
   - Hero section with high-contrast typography and subtle feature tiles.
   - Card container with clean Sign In / Sign Up tabs.
2. Refine `ProfilePage.jsx`:
   - User account summary cards and security credentials form with clear password validation rules.

### Phase 6: Validation, Consistency Audit & Build
1. Execute `npm run build` to ensure zero compilation or bundling issues.
2. Comprehensive visual and token consistency audit across all components.
3. Verify dual-theme (Light/Dark) reactivity without reload across all 4 primary routes.

---

## 5. Consistency Audit Matrix & Implementation Status

| Component / Surface | Light Mode Token | Dark Mode Token | Elevation / Shadow | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Viewport Background** | `bg-slate-50` | `dark:bg-dark-bg` | Flat | Verified |
| **Header / App Shell** | `bg-white` / `border-slate-200` | `dark:bg-dark-surface` / `dark:border-dark-border` | `shadow-subtle` | Verified |
| **Sidebar Container** | `bg-white` / `border-slate-200` | `dark:bg-dark-surface` / `dark:border-dark-border` | `shadow-subtle` | Verified |
| **Active Nav / Chat Item** | `bg-brand-50` / `text-brand-700` | `dark:bg-brand-500/10` / `dark:text-brand-300` | `shadow-xs` | Verified |
| **Assistant Chat Bubble** | `bg-white` / `border-slate-200` | `dark:bg-dark-surface` / `dark:border-dark-border` | `shadow-xs` | Verified |
| **User Chat Bubble** | `bg-brand-600` / `text-white` | `bg-brand-600` / `text-white` | `shadow-xs` | Verified |
| **Input Fields** | `bg-slate-50` / `border-slate-200` | `dark:bg-dark-bg` / `dark:border-dark-border` | `shadow-xs` / `focus:border-brand-500` | Verified |
| **Primary Buttons** | `bg-brand-600 hover:bg-brand-700` | `bg-brand-600 dark:hover:bg-brand-500` | `shadow-xs` | Verified |
| **Secondary Buttons** | `bg-white hover:bg-slate-50` | `dark:bg-dark-card dark:hover:bg-slate-800` | `shadow-xs` | Verified |
| **Cards & Panels** | `bg-white` / `border-slate-200` | `dark:bg-dark-card` / `dark:border-dark-border` | `shadow-card` | Verified |
| **Modals & Dialogs** | `bg-white` / `border-slate-200` | `dark:bg-dark-surface` / `dark:border-dark-border` | `shadow-elevated` | Verified |
| **Toast Notifications** | `bg-white/95` / `border-slate-200` | `dark:bg-dark-surface/95` / `dark:border-dark-border` | `shadow-elevated` | Verified |
| **Status (Active/Connected)** | `bg-emerald-50 text-emerald-700` | `dark:bg-emerald-500/15 dark:text-emerald-400` | Subtle pill border | Verified |
| **Status (Paused/Warning)** | `bg-amber-50 text-amber-700` | `dark:bg-amber-500/15 dark:text-amber-400` | Subtle pill border | Verified |
| **Status (Danger/Action)** | `bg-red-50 text-red-600` | `dark:bg-red-500/10 dark:text-red-400` | Subtle pill border | Verified |

---

## 6. Success Criteria

* [x] Recognizable page structure, layout, and 100% unchanged functionality.
* [x] Flawless Light and Dark theme support across all 4 pages (Auth, Chat, Sites, Profile).
* [x] Standardized typography, spacing, inputs, buttons, cards, status badges, modals, and toasts.
* [x] Clean production build with zero warnings or errors (`npm run build`).

---

## 7. Deferred Items & Future Roadmap (To Be Addressed Later)

The following secondary enhancements have been cataloged for subsequent feature iterations:

1. **Global Keyboard Shortcuts**:
   - `⌘ + K` / `Ctrl + K` global command palette for quick site switching.
   - `⌘ + /` / `Ctrl + /` for instantaneous theme toggle from any view.
2. **Extended Multi-Site Integrations**:
   - Webhook-based instant sync notifications from remote WordPress installations.
   - Support for custom staging-to-production deployment pipelines.
3. **Advanced Accessibility (a11y) & i18n**:
   - Screen-reader aria live regions for stream-based chat assistant messages.
   - Localization dictionaries (JSON translation bundles) for multilingual agency teams.
4. **Enhanced Chat Data Exporting**:
   - Export chat command logs and site diff history to Markdown/PDF formats.
