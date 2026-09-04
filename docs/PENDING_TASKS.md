# 📋 Pending Tasks & Bugfix Backlog

This document tracks pending bugs, UI/UX improvements, and optimization tasks to be addressed.

---

## 🚀 Active Pending Tasks

*All prioritized backlog items are currently complete.*

---

## ✅ Completed Tasks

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
