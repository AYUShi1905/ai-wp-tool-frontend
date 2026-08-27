# 📋 Pending Tasks & Bugfix Backlog

This document tracks pending bugs, UI/UX improvements, and optimization tasks to be addressed.

---

## 🚀 Active Pending Tasks

### 🟡 UX & Navigation Enhancements

- [ ] **1. Add Reconnect CTA in Disconnected Empty Sidebar State**
  - **File:** [`src/components/sidebar/SidebarLayout.jsx`](file:///home/ubuntu/AYUSHI/ai-wp-tool-frontend/src/components/sidebar/SidebarLayout.jsx)
  - **Issue:** When an active site is disconnected and has no chat history yet, the empty state displays a disabled `+ Start New Chat` button without direct reconnect guidance.
  - **Action Required:**
    - Render an inline "Reconnect Server Settings" button linking to `/sites/:siteId` when the selected site is disconnected.

---

## ✅ Completed Tasks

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
