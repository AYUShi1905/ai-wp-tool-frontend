# Pending Tasks & API Integration Checklist

Track and check off pending fixes, backend alignments, and upcoming frontend tasks.

---

## 📋 Backend Integration & Bugfix Checklist

- [ ] **1. `SiteContext.jsx` - Wire up `submitRevisionFeedback` API Call**
  - **File:** `src/context/SiteContext.jsx`
  - **Function:** `submitRevisionFeedback` (~line 802)
  - **Details:** `response?.status` is referenced directly without executing the API call first.
  - **Action Required:**
    ```javascript
    const response = await agentService.requestRevision(activeChatId, activeSiteId, feedbackText.trim());
    ```
    Add right above `const rawStatus = response?.status;`.
  - **Target Endpoint:** `POST /api/v1/agent/threads/{thread_id}/resume` with `{ site_id, action: "feedback", feedback: "..." }`.

- [ ] **2. `SiteManagementPage.jsx` - Eliminate Redundant Sequential API Calls**
  - **File:** `src/pages/SiteManagementPage.jsx` (lines 359–363)
  - **Details:** `handleConfirmAction` executes `siteService.updateSite` + `siteService.setTargetTheme` and then immediately calls `updateSite()` from `SiteContext` which repeats both calls.
  - **Action Required:** Remove direct `siteService` calls in `handleConfirmAction` and rely solely on `await updateSite(targetId, updateData)`.

- [ ] **3. `SiteContext.jsx` - Enhance `updateSite` Backend Failure Notification**
  - **File:** `src/context/SiteContext.jsx` (line 401)
  - **Details:** If `siteService.updateSite` fails on the backend, it currently catches silently and only logs to console, leaving the user unaware of remote synchronization failures.
  - **Action Required:** Propagate error or trigger `showToast(err.message || 'Failed to sync site updates to backend', 'error')`.

---



  <!-- ### Option 2: Modular / Atomic Commits (If Committing Separately)

  #### Commit 1: ACF Pro Payload Alignment

    fix(api): add url field to setup-acf-pro endpoint payload

    - Update `siteService.setupAcfPro` to pass `url` in JSON body for POST /sites/setup-acf-pro
    - Pass `url: siteUrl.trim()` from `handleSetupAcfPro` in AddSiteModal

  #### Commit 2: Step 2 Gating & Explicit Project Selection

    feat(site-modal): gate Step 2 on ACF Pro and require explicit project selection

    - Block transition to Step 3 until ACF Pro is verified/installed on the selected WordPress site
    - Render ACF Pro license activation card directly in Step 2
    - Initialize `selectedPath` as empty on Step 2 entry to prevent accidental auto-selection of the first project
    - Disable 'Discover Themes & Verify' button until a project card is clicked

  #### Commit 3: Wizard Draft Reset Lifecycle

    fix(site-modal): resolve draft auto-sync race condition and reset on disconnect

    - Ensure sessionStorage draft is completely wiped upon successful site creation
    - Sync modal state with draft only when opened, resetting cleanly to Step 1 if no draft exists
    - Clear AddSiteModal wizard draft in SiteContext when a site is disconnected

  #### Commit 4: Pending Tasks Documentation

    docs: add pending tasks and API integration checklist

    - Create docs/PENDING_TASKS.md with markdown checklist to track deferred bugfixes and endpoint alignments -->

<!-- ########### 24-08-2026 changes  📁 1. siteService.js

  • Lines 35–53 (setupAcfPro):
      • Change: Added url to the parameter list and JSON body of POST /api/v1/sites/setup-acf-pro.
      • Payload Structure:
        {
          "host": "string",
          "username": "string",
          "password": "string | null",
          "ssh_key": "string | null",
          "port": 0,
          "wp_root_path": "string",
          "url": "string | null",
          "license_key": "string"
        }


  ──────
  ### 📁 2. AddSiteModal.jsx

  • Lines 63–97 (Draft Auto-Sync Lifecycle):
      • Updated the useEffect auto-sync to only run while isAddSiteModalOpen is active and hasData is true.
      • When handleReset() clears fields, the effect removes the draft from sessionStorage instead of re-saving empty objects.
  • Lines 123–153 (Modal Open State Synchronization):
      • Added an effect on isAddSiteModalOpen: if no active draft is in sessionStorage, it triggers a full state reset so reopening the modal
      starts cleanly on Step 1.
  • Lines 210–218 (handleDiscoverProjects):
      • Removed Auto-Selection: Step 1 no longer auto-selects res.discovered_projects[0].path. selectedPath is initialized to an empty string ''.
  • Lines 230–275 (handleDiscoverThemes & ACF Gate):
      • Checked res.acf_pro_installed ?? res.acf_active.
      • Gated Transition: Only calls setStep(3) if isAcfInstalled === true. If false, execution stays on Step 2.
  • Lines 281–308 (handleSetupAcfPro):
      • Passed url: siteUrl.trim() into siteService.setupAcfPro.
  • Lines 754–827 (Step 2 ACF Pro Setup UI):
      • Rendered the mandatory ACF Pro license key card and "Install & Activate ACF Pro" button directly in Step 2.
  • Lines 840–870 (Step 2 Bottom Proceed Button):
      • Set disabled={isLoading || !selectedPath || acfProInstalled === false || isSettingUpAcf} with disabled:cursor-not-allowed.
      • When !selectedPath: Displays 📁 Select a Project Above.
      • When missing ACF Pro: Displays 🔒 Proceed to Theme Selection with warning tooltip.
      • When ACF Pro is verified: Unlocks to Proceed to Theme Selection →.
  • Lines 950–975 & 1048 (Step 3 Defense-in-Depth):
      • Replaced duplicate setup card in Step 3 with a verified badge (✓ ACF Pro Verified & Ready).
      • Added validation guard in handleConfirmSave checking if (!acfProInstalled).

  ──────
  ### 📁 3. SiteContext.jsx

  • Lines 468–471 (disconnectSite):
      • Added sessionStorage.removeItem('add_site_wizard_draft') inside disconnectSite so disconnecting a site wipes any leftover wizard draft.

  ──────
  ### 📁 4. PENDING_TASKS.md (New File)

  • Created a tracking document with markdown checkboxes for future tasks:
      1. SiteContext.jsx - Wire up agentService.requestRevision in submitRevisionFeedback.
      2. SiteManagementPage.jsx - Remove duplicate siteService calls in handleConfirmAction.
      3. SiteContext.jsx - Surface toast notification when updateSite backend call fails.
 -->

