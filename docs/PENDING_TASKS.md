# 📋 Pending Tasks & Bugfix Backlog

This document tracks pending bugs, UI/UX improvements, and optimization tasks to be addressed.

---

## 🚀 Active Pending Tasks

*All prioritized backlog items are currently complete.*

---

## ✅ Completed Tasks

- [x] **Content Security Policy (CSP) & Defense-in-Depth Protocol Sanitization (Fix 1.2)**
  - **Files:** [`index.html`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/index.html), [`src/components/common/MarkdownRenderer.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/common/MarkdownRenderer.jsx)
  - **Summary:** Added Content Security Policy `<meta>` tag to `index.html` restricting object execution, base URIs, and unapproved script sources. Added protocol whitelist sanitization (`http://`, `https://`, `mailto:`) in `MarkdownRenderer.jsx` to block `javascript:` or `data:` URI execution via rendered markdown links.

- [x] **Abort In-Flight AI Generation on Chat Deletion & Clean Attachment Previews (Fix 2.1)**
  - **File:** [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx)
  - **Summary:** Added thread tracking via `generatingThreadIdRef`. On `deleteChat`, in-flight requests for that chat are immediately aborted, and completed promises check whether the thread was deleted before populating messages or state. Also revokes blob preview URLs to release memory.

- [x] **Cross-User State Isolation in localStorage on Shared Workstations (Fix 2.2)**
  - **Files:** [`src/services/authService.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/authService.js), [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/components/layout/ChatLayout.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/layout/ChatLayout.jsx), [`src/pages/SiteManagementPage.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/pages/SiteManagementPage.jsx)
  - **Summary:** Namespaced `disconnected_site_ids` and `theme_warning_ack` by user ID (`user.id`). Added re-sync upon user account changes and automated cleanup of site/user-scoped keys in `localStorage` upon logout.

- [x] **Scrub In-Memory Credentials & Session Drafts on User Logout (Fix 2.3)**
  - **Files:** [`src/services/authService.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/authService.js), [`src/components/site/AddSiteModal.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/site/AddSiteModal.jsx)
  - **Summary:** Added `clearInMemoryCredentials()` export in `AddSiteModal.jsx` to zero out in-memory passwords, SSH private keys, and ACF license keys. Added `auth:logout` custom event dispatching and `sessionStorage.removeItem('add_site_wizard_draft')` in `authService.logout()`. Added reactive cleanup on `user.id` transitions and `auth:logout` events to eliminate cross-session credential leakage on shared workstations.

- [x] **Lazy Loading & Payload Optimization for Site Backups Diff History (Fix 3.2)**
  - **Files:** [`src/services/siteService.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/siteService.js), [`src/pages/SiteBackupsPage.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/pages/SiteBackupsPage.jsx), [`src/components/site/FileDiffModal.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/site/FileDiffModal.jsx)
  - **Summary:** Reduced initial backup fetch limit from 100 to 50, added `getBatchBackupDiff` helper, passed `siteId` to `FileDiffModal`, and implemented on-demand diff fetching with visual loading/error states in `FileDiffModal`.

- [x] **Git-Style Diff & Delta Engine Visualizer & Line-Change Badges**
  - **Files:** [`src/components/site/FileDiffModal.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/site/FileDiffModal.jsx), [`src/pages/SiteBackupsPage.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/pages/SiteBackupsPage.jsx), [`src/components/site/RollbackConfirmModal.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/site/RollbackConfirmModal.jsx)
  - **Summary:** Upgraded the backup and rollback UI to support the new Git-style Diff & Delta engine. Built a full GitHub-style Split (Side-by-Side) Diff Viewer in `FileDiffModal` featuring two-column comparison (Original Before vs Modified After), dynamic programming LCS word-level token diffing, dual line numbers, a mode switcher (Split / Unified / Raw), and fullscreen expansion. Added GitHub-style line-change badges (`+3` / `-0`), batch-level aggregate stats, and updated rollback copy for database-backed non-destructive multi-turn rollbacks.

- [x] **Forward User-Modified Staged Code on Deployment**
  - **Files:** [`src/services/agentService.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/agentService.js), [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx)
  - **Summary:** Updated `resumeThread` and `approveAndDeploy` to forward user-modified staged file contents in the resume payload, ensuring manual edits are deployed to remote themes.

- [x] **Prevent Thread Route Synchronization Race on Hard Refresh**
  - **Files:** [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/pages/ChatPage.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/pages/ChatPage.jsx)
  - **Summary:** Added `isLoadingThreads` state to gate the URL redirect in `ChatPage.jsx`, eliminating premature fallback redirection when accessing `/chat/:chatId` on page reload.

- [x] **Eliminate Single-Message Thread History Re-Fetching Loop**
  - **File:** [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx)
  - **Summary:** Replaced `length > 1` heuristic with a `loadedThreadIdsRef` tracker, ensuring single-message and newly created threads are fetched only once.

- [x] **Global Session Expiry (HTTP 401) Automatic Logout & Redirection**
  - **Files:** [`src/services/api.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/api.js), [`src/context/AuthContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/AuthContext.jsx)
  - **Summary:** Configured `api.js` to dispatch `auth:unauthorized` on 401 responses for authenticated endpoints, triggering automatic token cleanup and redirection to `/login`.

- [x] **Add Reconnect CTA in Disconnected Empty Sidebar State**
  - **File:** [`src/components/sidebar/SidebarLayout.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/sidebar/SidebarLayout.jsx)
  - **Summary:** Added direct "Reconnect Server Settings" CTA linking to `/sites/:siteId` when the selected site is disconnected and has no chat history.

- [x] **Stop / Pause Active AI Generation in Chat**
  - **Files:** [`src/services/api.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/api.js), [`src/services/agentService.js`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/services/agentService.js), [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/components/chat/ChatInput.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/chat/ChatInput.jsx)
  - **Summary:** Added `AbortController` signal cancellation to in-flight API calls, implemented `pauseGeneration()` in context, and transformed the Send button into an interactive Stop/Pause button (with `Escape` shortcut support) during active generation.

- [x] **Active Thread Deletion URL Route & State Synchronization**
  - **Files:** [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/components/sidebar/SidebarLayout.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/sidebar/SidebarLayout.jsx)
  - **Summary:** Updated `deleteChat` to return the new active conversation thread ID and synchronized React Router navigation in `SidebarLayout.jsx` with `{ replace: true }`, preventing deleted thread resuscitation and 404 history polling errors in `ChatPage.jsx`.

- [x] **Fix Site Switching URL & Active Thread Desync**
  - **Files:** [`src/components/site/SiteSelectorDropdown.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/site/SiteSelectorDropdown.jsx), [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx)
  - **Summary:** Updated `selectSite` to return the first available conversation thread and synchronized URL navigation to prevent stale `:chatId` parameters and race conditions in `ChatPage.jsx`.

- [x] **Resolve Dual Toast Notification Clashing**
  - **Files:** [`src/context/AuthContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/AuthContext.jsx), [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/components/common/Toast.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/common/Toast.jsx)
  - **Summary:** Centralized toast notifications into `AuthContext`, upgraded `Toast.jsx` with a non-overlapping animated queue, and removed duplicate DOM elements.

- [x] **Chat Draft & Attachment Persistence Across Navigation**
  - **Files:** [`src/context/SiteContext.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/context/SiteContext.jsx), [`src/components/chat/ChatInput.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/chat/ChatInput.jsx)
  - **Summary:** Preserved un-sent prompt text and image attachments when switching pages or navigating across the application.

- [x] **IST Timestamp Formatting in History & Backups**
  - **File:** [`src/pages/SiteBackupsPage.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/pages/SiteBackupsPage.jsx)
  - **Summary:** Standardized deployment batch timestamps to Indian Standard Time (`26 Aug 2026, 10:21 AM`).
