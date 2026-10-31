import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { siteService } from '../services/siteService';
import { agentService } from '../services/agentService';
import { triggerRateLimitEvent } from '../utils/useRateLimit';
import { revokeAttachmentPreview } from '../utils/imageAttachmentHelper';
import { formatTime, formatSmartTimestamp } from '../utils/dateTimeHelper';

const SiteContext = createContext();

// Helper to generate RFC4122 v4 UUID
export const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const SiteProvider = ({ children }) => {
  let location;
  try {
    location = useLocation();
  } catch (e) {
    location = { pathname: '/chat' };
  }
  const isChatRoute = Boolean(location?.pathname && (location.pathname.startsWith('/chat') || location.pathname === '/'));

  const { isAuthenticated, user, showToast: authShowToast } = useAuth();
  const abortControllerRef = useRef(null);
  const generatingThreadIdRef = useRef(null);
  const [sites, setSites] = useState([]);
  const [activeSiteId, setActiveSiteId] = useState(null);
  
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  
  const [messages, setMessages] = useState({});
  const [threadStates, setThreadStates] = useState({}); // { [threadId]: { status, uiBlueprint, stagedFiles, backupJobId, filesWritten, latestMessage } }
  
  // Ref-based draft store prevents keystroke re-render cascades to root context subscribers
  const chatDraftsRef = useRef({}); // { [threadId]: { text: string, attachments: Array } }
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [isResolvingCollision, setIsResolvingCollision] = useState(false);
  const [isLoadingThreads, setIsLoadingThreads] = useState(false);
  const [isLoadingThreadHistory, setIsLoadingThreadHistory] = useState(false);

  const loadedThreadIdsRef = useRef(new Set());

  const [isAddSiteModalOpen, setIsAddSiteModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const updateChatDraft = useCallback((chatId, draftData) => {
    if (!chatId) return;
    chatDraftsRef.current[chatId] = {
      text: draftData?.text ?? chatDraftsRef.current[chatId]?.text ?? '',
      attachments: draftData?.attachments ?? chatDraftsRef.current[chatId]?.attachments ?? []
    };
  }, []);

  const getChatDraft = useCallback((chatId) => {
    if (!chatId) return { text: '', attachments: [] };
    return chatDraftsRef.current[chatId] || { text: '', attachments: [] };
  }, []);

  const clearChatDraft = useCallback((chatId) => {
    if (!chatId) return;
    delete chatDraftsRef.current[chatId];
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    if (authShowToast) {
      authShowToast(message, type);
    }
  }, [authShowToast]);

  // Sync sites from API when user is signed in
  useEffect(() => {
    const fetchSites = async () => {
      const token = localStorage.getItem('access_token');
      if (!isAuthenticated || !token) {
        setSites([]);
        setActiveSiteId(null);
        setChats([]);
        setActiveChatId(null);
        return;
      }

      try {
        const liveSites = await siteService.getSites();
        if (Array.isArray(liveSites) && liveSites.length > 0) {
          const sitesWithStatus = liveSites.map(site => ({
            ...site,
            connection_status: site.connection_status || 'connected'
          }));

          setSites(sitesWithStatus);
          const firstSite = sitesWithStatus[0];
          setActiveSiteId((curr) => {
            const exists = sitesWithStatus.find(s => s.id === curr);
            return exists ? curr : firstSite.id;
          });
        } else {
          setSites([]);
          setActiveSiteId(null);
          setChats([]);
          setActiveChatId(null);
        }
      } catch (err) {
        console.error('Error fetching user sites:', err.message);
        setSites([]);
        setActiveSiteId(null);
        setChats([]);
        setActiveChatId(null);
      }
    };

    fetchSites();
  }, [isAuthenticated]);

  // Reusable thread loader for active or specified site
  const loadSiteThreads = useCallback(async (siteIdOverride) => {
    const targetSiteId = siteIdOverride || activeSiteId;
    if (!targetSiteId) {
      setChats([]);
      setActiveChatId(null);
      return;
    }

    setIsLoadingThreads(true);
    try {
      const res = await agentService.getSiteThreads(targetSiteId);
      const serverThreads = res?.threads || [];

      if (serverThreads.length > 0) {
        const mappedChats = serverThreads.map((t) => ({
          id: t.thread_id,
          title: t.title || t.section_name || 'WordPress Section',
          section_name: t.section_name,
          siteId: targetSiteId,
          status: t.status,
          lastMessage: t.last_message_preview || 'Ready to assist',
          timestamp: t.updated_at
            ? formatSmartTimestamp(t.updated_at)
            : 'Recent'
        }));

        setChats(mappedChats);
        
        // Select existing or first thread
        setActiveChatId((curr) => {
          const exists = mappedChats.find((c) => c.id === curr);
          return exists ? curr : mappedChats[0].id;
        });
      } else {
        // Initialize fresh thread UUID for this site
        const freshId = generateUUID();
        loadedThreadIdsRef.current.add(freshId);
        const targetSite = sites.find((s) => s.id === targetSiteId);
        const initialChat = {
          id: freshId,
          title: targetSite?.name ? `${targetSite.name} Section` : 'New Section Chat',
          siteId: targetSiteId,
          status: 'conversational',
          lastMessage: 'Ready to build WordPress sections',
          timestamp: 'Just now'
        };

        setChats([initialChat]);
        setActiveChatId(freshId);
        setMessages({
          [freshId]: [
            {
              id: `msg_init_${Date.now()}`,
              sender: 'assistant',
              text: `🎉 Connected to **${targetSite?.name || 'WordPress Site'}**!\n\n` +
                    `Upload a screenshot mockup or provide a prompt (e.g. *"Create a modern hero section with CTA buttons"*), and I will generate the complete ACF field group, PHP template, and scoped CSS styles for your theme.`,
              timestamp: formatTime(new Date()),
              attachments: []
            }
          ]
        });
      }
    } catch (err) {
      console.warn('[Agent API] Could not fetch site threads:', err.message);
      // Fallback local initial thread
      const freshId = generateUUID();
      loadedThreadIdsRef.current.add(freshId);
      const initialChat = {
        id: freshId,
        title: 'WordPress Chat',
        siteId: targetSiteId,
        status: 'conversational',
        lastMessage: 'Session started',
        timestamp: 'Just now'
      };
      setChats([initialChat]);
      setActiveChatId(freshId);
    } finally {
      setIsLoadingThreads(false);
    }
  }, [activeSiteId, sites]);

  // When active site changes or route changes: fetch thread list ONLY when on a chat route (/chat, /chat/:chatId, /)
  useEffect(() => {
    if (!activeSiteId) {
      setChats([]);
      setActiveChatId(null);
      return;
    }

    // Skip eager fetching when browsing non-chat pages (/backups, /sites, /profile, /sections)
    if (!isChatRoute) {
      return;
    }

    loadSiteThreads(activeSiteId);
  }, [activeSiteId, isChatRoute, loadSiteThreads]);

  // Load thread history when activeChatId changes (ONLY on chat routes)
  useEffect(() => {
    if (!activeChatId || !isChatRoute) return;

    // Check if we already loaded full history for this thread
    if (loadedThreadIdsRef.current.has(activeChatId)) {
      return;
    }
    if (messages[activeChatId] && messages[activeChatId].length > 1) {
      loadedThreadIdsRef.current.add(activeChatId);
      return;
    }

    const fetchHistory = async () => {
      setIsLoadingThreadHistory(true);
      try {
        const historyData = await agentService.getThreadHistory(activeChatId);
        loadedThreadIdsRef.current.add(activeChatId);
        if (historyData && Array.isArray(historyData.messages)) {
          // Helper to detect raw file/directory scan dumps from internal agent tools
          const isRawToolDump = (text) => {
            if (typeof text !== 'string') return false;
            const trimmed = text.trim();
            if (!trimmed) return true;
            const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
            if (lines.length >= 3) {
              const filePattern = /\.(php|json|css|js|md|txt|pot|png|jpg|dist|lock|xml|yml|yaml|svg|ico)$/i;
              const fileCount = lines.filter((l) => filePattern.test(l) || !l.includes(' ')).length;
              const hasSentence = trimmed.includes(' ') && /[.!?](\s|$)/.test(trimmed);
              if (fileCount / lines.length > 0.65 && !hasSentence && !trimmed.toLowerCase().includes('staged') && !trimmed.toLowerCase().includes('blueprint')) {
                return true;
              }
            }
            return false;
          };

          // Filter out internal agent tool calls, system messages, and raw tool dumps
          const validMessages = historyData.messages.filter((m) => {
            if (!m) return false;
            const role = (m.role || '').toLowerCase();
            const type = (m.type || '').toLowerCase();
            if (['tool', 'system', 'function', 'tool_result'].includes(role)) return false;
            if (['tool', 'system', 'function', 'tool_result'].includes(type)) return false;

            const content = typeof m.content === 'string' ? m.content.trim() : '';
            const hasStaged = Array.isArray(m.staged_files) && m.staged_files.length > 0;
            const hasBlueprint = Boolean(m.ui_blueprint);
            const hasCollision = Boolean(m.collision_info) || m.status === 'collision_detected';

            if (!content && !hasStaged && !hasBlueprint && !hasCollision) return false;

            // Discard assistant messages that are raw directory dumps with no user-facing conversational text
            if ((role === 'assistant' || role === 'ai') && !hasStaged && !hasBlueprint && !hasCollision) {
              if (isRawToolDump(content)) return false;
            }

            return true;
          });

          const firstAssistantIdx = validMessages.findIndex((m) => m.role === 'assistant' || m.role === 'ai');
          const lastAssistantIdx = validMessages.map((m) => m.role).lastIndexOf('assistant');
          const resolvedHistoryStatus = historyData.status === 'collision_detected'
            ? 'collision_detected'
            : (historyData.status || (historyData.staged_files?.length > 0 ? 'interrupted' : 'conversational'));

          const formattedMessages = validMessages.map((m, idx) => {
            const isAssistant = m.role === 'assistant' || m.role === 'ai' || m.sender === 'assistant';
            const isLastAssistant = idx === lastAssistantIdx;
            const rawStaged = m.staged_files || (isLastAssistant && historyData.staged_files?.length > 0 ? historyData.staged_files : []);
            const stagedFiles = rawStaged.map((f) => ({
              ...f,
              original_content: f.original_content !== undefined ? f.original_content : f.content,
              is_user_modified: Boolean(f.is_user_modified)
            }));
            const msgStatus = m.status || (isLastAssistant ? resolvedHistoryStatus : null);
            const filesWritten = m.files_written || (isLastAssistant ? historyData.files_written || [] : []);
            const backupJobId = m.backup_job_id || (isLastAssistant ? historyData.backup_job_id || null : null);
            const collisionInfo = m.collision_info || (isLastAssistant ? historyData.collision_info || null : null);

            return {
              id: m.id || `hist_${idx}_${Date.now()}`,
              sender: isAssistant ? 'assistant' : 'user',
              text: typeof m.content === 'string' ? m.content : (m.text || ''),
              timestamp: m.created_at
                ? formatTime(m.created_at)
                : formatTime(new Date()),
              attachments: m.attachments || [],
              staged_files: stagedFiles,
              status: msgStatus,
              files_written: filesWritten,
              backup_job_id: backupJobId,
              collision_info: collisionInfo,
              // Attach blueprint ONLY to the message that has it or the initial assistant message from /chat
              ui_blueprint: m.ui_blueprint || (idx === firstAssistantIdx ? historyData.ui_blueprint || null : null)
            };
          });

          setMessages((prev) => ({
            ...prev,
            [activeChatId]: formattedMessages
          }));

          const historyStagedFiles = (historyData.staged_files || []).map((f) => ({
            ...f,
            original_content: f.original_content !== undefined ? f.original_content : f.content,
            is_user_modified: Boolean(f.is_user_modified)
          }));

          setThreadStates((prev) => ({
            ...prev,
            [activeChatId]: {
              status: resolvedHistoryStatus,
              collisionInfo: historyData.collision_info || null,
              uiBlueprint: historyData.ui_blueprint || null,
              stagedFiles: historyStagedFiles,
              backupJobId: historyData.backup_job_id || null,
              filesWritten: historyData.files_written || [],
              latestMessage: historyData.messages[historyData.messages.length - 1]?.content || ''
            }
          }));
        }
      } catch (err) {
        // Silently skip if it's a freshly generated local thread not yet stored on server
        console.debug('[Agent API] Thread history not available yet:', err.message);
      } finally {
        setIsLoadingThreadHistory(false);
      }
    };

    fetchHistory();
  }, [activeChatId, isChatRoute]);

  const activeSite = sites.find((s) => s.id === activeSiteId) || sites[0] || null;
  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0] || null;
  const siteChats = activeSiteId ? chats.filter((c) => c.siteId === activeSiteId) : [];
  const activeMessages = activeChatId ? messages[activeChatId] || [] : [];
  const activeThreadState = activeChatId ? threadStates[activeChatId] || null : null;

  const hasUnsavedEdits = Boolean(
    activeThreadState?.status === 'interrupted' &&
    Array.isArray(activeThreadState?.stagedFiles) &&
    activeThreadState.stagedFiles.some((f) => f.is_user_modified)
  );

  const unsavedEditsCount = (activeThreadState?.status === 'interrupted' && Array.isArray(activeThreadState?.stagedFiles))
    ? activeThreadState.stagedFiles.filter((f) => f.is_user_modified).length
    : 0;

  // Warn before browser window or tab reload if current session has un-deployed manual code edits
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedEdits) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedEdits]);

  const selectChat = useCallback((chatId) => {
    setActiveChatId(chatId);
    const chat = chats.find((c) => c.id === chatId);
    if (chat && chat.siteId && chat.siteId !== activeSiteId) {
      setActiveSiteId(chat.siteId);
    }
  }, [chats, activeSiteId]);

  const selectSite = useCallback((siteId) => {
    if (!siteId) return null;
    setActiveSiteId(siteId);
    const existingChats = chats.filter((c) => c.siteId === siteId);
    if (existingChats.length > 0) {
      const firstChatId = existingChats[0].id;
      setActiveChatId(firstChatId);
      return firstChatId;
    }
    return null;
  }, [chats]);

  const createNewChat = useCallback((siteIdOverride) => {
    const targetSiteId = siteIdOverride || activeSiteId || sites[0]?.id || null;
    const targetSite = sites.find((s) => s.id === targetSiteId) || activeSite || sites[0] || null;
    const existingForSite = chats.filter((c) => c.siteId === targetSite?.id);
    const chatNumber = existingForSite.length + 1;

    const newThreadId = generateUUID();
    loadedThreadIdsRef.current.add(newThreadId);
    const chatTitle = targetSite ? `Section #${chatNumber}` : `New Section ${chats.length + 1}`;

    const newChat = {
      id: newThreadId,
      title: chatTitle,
      siteId: targetSite?.id || null,
      status: 'conversational',
      lastMessage: 'Ready to build WordPress sections',
      timestamp: formatSmartTimestamp(new Date())
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newThreadId);

    const initText = targetSite
      ? `🎉 Started new section chat for **${targetSite.name || targetSite.siteLabel || 'Remote Site'}**!\n\nUpload an image mockup or tell me what component to build.`
      : `🎉 New chat session started! Connect or select a site to begin.`;

    setMessages((prev) => ({
      ...prev,
      [newThreadId]: [
        {
          id: `msg_init_${Date.now()}`,
          sender: 'assistant',
          text: initText,
          timestamp: formatTime(new Date()),
          attachments: []
        }
      ]
    }));

    return newThreadId;
  }, [activeSiteId, activeSite, sites, chats]);

  const deleteChat = useCallback(async (chatId) => {
    const chatToDelete = chats.find((c) => c.id === chatId);
    const targetSiteId = chatToDelete?.siteId || activeSiteId;

    // Abort in-flight AI generation if this thread is currently generating
    if (generatingThreadIdRef.current === chatId || (activeChatId === chatId && isGenerating)) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      generatingThreadIdRef.current = null;
      setIsGenerating(false);
    }

    // Clean up any blob attachment previews for this chat to free memory
    try {
      const chatMsgs = messages[chatId] || [];
      chatMsgs.forEach((msg) => {
        if (Array.isArray(msg.attachments)) {
          msg.attachments.forEach(revokeAttachmentPreview);
        }
      });
      const draft = chatDraftsRef.current[chatId];
      if (draft && Array.isArray(draft.attachments)) {
        draft.attachments.forEach(revokeAttachmentPreview);
      }
    } catch (e) {}

    loadedThreadIdsRef.current.delete(chatId);

    // Delete on backend
    try {
      await agentService.deleteThread(chatId);
    } catch (err) {
      console.warn('[Agent API] Delete thread backend error:', err.message);
    }

    setChats((prev) => prev.filter((c) => c.id !== chatId));
    setMessages((prev) => {
      const updated = { ...prev };
      delete updated[chatId];
      return updated;
    });
    setThreadStates((prev) => {
      const updated = { ...prev };
      delete updated[chatId];
      return updated;
    });
    delete chatDraftsRef.current[chatId];

    let nextChatId = null;
    if (activeChatId === chatId) {
      const remainingForSite = chats.filter((c) => c.id !== chatId && c.siteId === targetSiteId);
      if (remainingForSite.length > 0) {
        nextChatId = remainingForSite[0].id;
        setActiveChatId(nextChatId);
      } else {
        nextChatId = createNewChat(targetSiteId);
      }
    }
    return nextChatId;
  }, [chats, activeSiteId, activeChatId, isGenerating, messages, createNewChat]);

  const addSite = useCallback((newSite) => {
    setSites((prev) => [newSite, ...prev]);
    setActiveSiteId(newSite.id);
  }, []);

  const updateSite = useCallback(async (siteId, siteData) => {
    const existingSite = sites.find((s) => s.id === siteId);
    const { target_theme, ...editableDetails } = siteData;
    let updated = { ...siteData };

    if (Object.keys(editableDetails).length > 0) {
      try {
        const res = await siteService.updateSite(siteId, editableDetails);
        updated = { ...updated, ...(res || {}) };
      } catch (err) {
        console.warn('Backend update failed:', err.message);
        showToast(err.message || 'Failed to sync site updates to backend', 'error');
        throw err;
      }
    }

    if (target_theme && target_theme !== existingSite?.target_theme) {
      try {
        const themeRes = await siteService.setTargetTheme(siteId, target_theme);
        if (themeRes && typeof themeRes === 'object') {
          updated = { ...updated, ...themeRes, target_theme };
        }
      } catch (err) {
        console.warn('Backend theme update failed:', err.message);
        showToast(err.message || 'Failed to sync target theme to backend', 'error');
        throw err;
      }
    }

    setSites((prev) => prev.map((s) => (s.id === siteId ? { ...s, ...updated } : s)));
    return updated;
  }, [sites, showToast]);

  const updateTargetTheme = useCallback(async (siteId, targetTheme) => {
    try {
      const updated = await siteService.setTargetTheme(siteId, targetTheme);
      setSites((prev) => prev.map((s) => (s.id === siteId ? { ...s, ...updated, target_theme: targetTheme } : s)));
      return updated;
    } catch (err) {
      console.error('Failed to set target theme:', err.message);
      throw err;
    }
  }, []);

  const testSiteConnection = useCallback(async (siteId) => {
    try {
      const res = await siteService.testConnection(siteId);
      setSites((prev) =>
        prev.map((s) => {
          if (s.id === siteId) {
            return {
              ...s,
              wp_cli_available: res.wp_cli_available,
              acf_active: res.acf_active,
              connection_status: res.status === 'success' ? 'connected' : 'failed'
            };
          }
          return s;
        })
      );
      return res;
    } catch (err) {
      console.error('Failed to test connection:', err.message);
      throw err;
    }
  }, []);

  const disconnectSite = useCallback(async (siteId) => {
    if (!siteId) return;
    try {
      await siteService.disconnectSite(siteId);

      // Clean up legacy localStorage if present
      try {
        const storageKey = user?.id ? `disconnected_site_ids_${user.id}` : 'disconnected_site_ids';
        localStorage.removeItem(storageKey);
      } catch (e) {}

      // Remove site from in-memory state
      setSites((prev) => prev.filter((s) => s.id !== siteId));
      setChats((prev) => prev.filter((c) => c.siteId !== siteId));

      if (activeSiteId === siteId) {
        const remaining = sites.filter((s) => s.id !== siteId);
        setActiveSiteId(remaining[0]?.id || null);
      }

      showToast('Site disconnected from your workspace.', 'info');
    } catch (err) {
      console.error('Failed to disconnect site on backend:', err.message);
      showToast(err.message || 'Failed to disconnect site.', 'error');
      throw err;
    }
  }, [sites, activeSiteId, user?.id, showToast]);

  const reconnectSite = useCallback(async (siteId) => {
    try {
      await siteService.testConnection(siteId);
      setSites((prev) =>
        prev.map((s) => (s.id === siteId ? { ...s, connection_status: 'connected' } : s))
      );
      showToast('Site reconnected successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to reconnect site. Please verify credentials.', 'error');
    }
  }, [showToast]);

  const deleteSite = useCallback(async (siteId) => {
    if (!siteId) return;
    const targetSite = sites.find((s) => s.id === siteId);

    try {
      await siteService.deleteSite(siteId);
    } catch (err) {
      console.error('Failed to delete site on backend:', err.message);
      showToast(err.message || 'Failed to delete site from dashboard.', 'error');
      throw err;
    }

    try {
      const storageKey = user?.id ? `disconnected_site_ids_${user.id}` : 'disconnected_site_ids';
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem('add_site_wizard_draft');
    } catch (e) {}

    setSites((prev) => prev.filter((s) => s.id !== siteId));
    setChats((prev) => prev.filter((c) => c.siteId !== siteId));

    if (activeSiteId === siteId) {
      const remaining = sites.filter((s) => s.id !== siteId);
      const nextSite = remaining[0] || null;
      setActiveSiteId(nextSite?.id || null);
    }

    showToast(`"${targetSite?.name || 'Site'}" permanently removed.`, 'success');
  }, [sites, activeSiteId, user?.id, showToast]);

  // SEND MESSAGE via Agent API
  const sendMessage = useCallback(async (text, attachments = []) => {
    if (activeSite?.connection_status === 'disconnected') {
      showToast('This site is disconnected. Reconnect to send messages.', 'error');
      return;
    }
    if (!activeSiteId) {
      showToast('Please select or connect a site first.', 'error');
      return;
    }

    let targetThreadId = activeChatId;
    if (!targetThreadId) {
      targetThreadId = createNewChat();
    }

    // Capture binary image file or public image URL if attached
    const fileAttachment = attachments.find((a) => a.file);
    const urlAttachment = attachments.find((a) => a.url);

    const imageFile = fileAttachment?.file || null;
    const imageUrl = urlAttachment?.url || null;

    // 1. Add User Message immediately to UI
    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: text || 'Please inspect attached design mockup.',
      timestamp: formatTime(new Date()),
      attachments: attachments
    };

    // Clean up draft for this thread
    clearChatDraft(targetThreadId);

    setMessages((prev) => ({
      ...prev,
      [targetThreadId]: [...(prev[targetThreadId] || []), userMsg]
    }));

    // Update lastMessage in sidebar list
    const attachmentPreviewText = imageFile 
      ? `Image: ${imageFile.name}` 
      : imageUrl 
      ? `URL: ${urlAttachment?.name || 'Screenshot'}` 
      : 'Generating code...';

    setChats((prev) =>
      prev.map((c) =>
        c.id === targetThreadId
          ? {
              ...c,
              lastMessage: text || attachmentPreviewText,
              timestamp: formatSmartTimestamp(new Date())
            }
          : c
      )
    );

    abortControllerRef.current = new AbortController();
    generatingThreadIdRef.current = targetThreadId;
    setIsGenerating(true);

    try {
      const response = await agentService.sendChatMessage({
        siteId: activeSiteId,
        threadId: targetThreadId,
        prompt: text || 'Generate WordPress section code for this screenshot.',
        imageFile: imageFile,
        imageUrl: imageUrl,
        signal: abortControllerRef.current?.signal
      });

      // If thread was deleted while generation was in flight, exit cleanly without recreating state
      if (!loadedThreadIdsRef.current.has(targetThreadId)) {
        return;
      }

      const rawStatus = response?.status;
      const latest_message = response?.latest_message || response?.message || '';
      const ui_blueprint = response?.ui_blueprint || response?.blueprint || null;
      const collision_info = response?.collision_info || null;
      const rawStagedFiles = response?.staged_files || response?.files || [];
      const staged_files = rawStagedFiles.map((f) => ({
        ...f,
        original_content: f.original_content !== undefined ? f.original_content : f.content,
        is_user_modified: false
      }));
      const title = response?.title;

      const status = rawStatus === 'collision_detected'
        ? 'collision_detected'
        : rawStatus === 'completed'
        ? 'completed'
        : (rawStatus === 'interrupted' || (staged_files && staged_files.length > 0) ? 'interrupted' : (rawStatus || 'conversational'));

      // 2. Append Assistant Response to Chat Transcript
      const aiMsg = {
        id: `msg_ai_${Date.now()}`,
        sender: 'assistant',
        text: latest_message || (status === 'collision_detected' ? 'Naming collision detected on the remote server.' : 'Staged WordPress section files for your review.'),
        timestamp: formatTime(new Date()),
        staged_files: staged_files,
        ui_blueprint: ui_blueprint,
        collision_info: collision_info,
        status: status
      };

      setMessages((prev) => ({
        ...prev,
        [targetThreadId]: [...(prev[targetThreadId] || []), aiMsg]
      }));

      // Update Thread State Machine
      setThreadStates((prev) => ({
        ...prev,
        [targetThreadId]: {
          status,
          collisionInfo: collision_info,
          uiBlueprint: ui_blueprint,
          stagedFiles: staged_files,
          backupJobId: null,
          filesWritten: [],
          latestMessage: latest_message
        }
      }));

      // Update Chat item metadata in sidebar
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetThreadId
            ? {
                ...c,
                title: title || ui_blueprint?.section_title || c.title,
                status: status,
                lastMessage: latest_message.split('\n')[0].replace(/\*\*/g, '') || c.lastMessage,
                timestamp: formatSmartTimestamp(new Date())
              }
            : c
        )
      );

      if (status === 'interrupted') {
        showToast('WordPress section code staged! Review in Code Preview tabs.', 'info');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.info('[Agent API] Generation stopped by user.');
        return;
      }

      console.error('[Agent API Error]:', err);

      // If thread was deleted while generation was in flight, do not append error message
      if (!loadedThreadIdsRef.current.has(targetThreadId)) {
        return;
      }

      let errorMsgText = `❌ **Error:** ${err.message}`;
      if (err.code === 'RATE_LIMIT_EXCEEDED' || err.status === 429 || err.message?.includes('429') || err.message?.toLowerCase().includes('rate limit')) {
        triggerRateLimitEvent(15);
        errorMsgText = `⚠️ **Groq API Rate Limit Reached.** Please wait 15 seconds before retrying.`;
        showToast('Rate limit reached. Retrying shortly...', 'error');
      } else if (err.code === 'REMOTE_CONNECTION_ERROR' || err.status === 500 || err.message?.includes('500')) {
        errorMsgText = `⚠️ **Connection Error:** Unable to reach remote WordPress host \`${activeSite?.host}\`. Please verify your server connection and credentials.`;
        showToast('Server connection error. Check credentials.', 'error');
      } else if (err.code === 'PERMISSION_DENIED') {
        errorMsgText = `⚠️ **Permission Denied:** You do not have permission to modify this site or generate sections.`;
        showToast('Permission denied.', 'error');
      } else {
        showToast(err.message || 'Failed to process prompt', 'error');
      }

      const errorAiMsg = {
        id: `msg_err_${Date.now()}`,
        sender: 'assistant',
        text: errorMsgText,
        timestamp: formatTime(new Date()),
        attachments: [],
        is_error: true,
        retry_prompt: text || '',
        retry_attachments: attachments || []
      };

      setMessages((prev) => ({
        ...prev,
        [targetThreadId]: [...(prev[targetThreadId] || []), errorAiMsg]
      }));
    } finally {
      abortControllerRef.current = null;
      generatingThreadIdRef.current = null;
      setIsGenerating(false);
    }
  }, [activeSite?.connection_status, activeSite?.host, activeSiteId, activeChatId, createNewChat, clearChatDraft, showToast]);

  // Pause / Stop in-flight AI generation
  const pauseGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    generatingThreadIdRef.current = null;
    setIsGenerating(false);
    showToast('AI generation stopped.', 'info');
  }, [showToast]);

  // APPROVE & DEPLOY staged code
  const approveStagedCode = useCallback(async () => {
    if (!activeChatId || !activeSiteId) return;

    setIsDeploying(true);
    try {
      const currentStaged = threadStates[activeChatId]?.stagedFiles || [];
      const response = await agentService.approveAndDeploy(activeChatId, activeSiteId, currentStaged);
      const {
        status = 'conversational',
        latest_message = '',
        files_written = [],
        backup_job_id = null,
        staged_files = []
      } = response;

      const hasNewStagedFiles = staged_files && staged_files.length > 0;

      // Update Thread State
      setThreadStates((prev) => ({
        ...prev,
        [activeChatId]: {
          ...(prev[activeChatId] || {}),
          status,
          stagedFiles: hasNewStagedFiles ? staged_files : [],
          filesWritten: files_written,
          backupJobId: backup_job_id,
          latestMessage: latest_message
        }
      }));

      // Append confirmation message to chat
      const confirmMsg = {
        id: `msg_deploy_${Date.now()}`,
        sender: 'assistant',
        text: latest_message || 'Files have been successfully approved and written to the WordPress theme with backups created.',
        timestamp: formatTime(new Date()),
        status: status,
        files_written: files_written,
        backup_job_id: backup_job_id,
        ...(hasNewStagedFiles ? { staged_files } : {})
      };

      setMessages((prev) => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), confirmMsg]
      }));

      // Update chat in sidebar
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? {
                ...c,
                status: status,
                lastMessage: latest_message.split('\n')[0].replace(/\*\*/g, '') || 'Deployed to WordPress Theme',
                timestamp: formatSmartTimestamp(new Date())
              }
            : c
        )
      );

      showToast('Successfully deployed section to WordPress theme!', 'success');
    } catch (err) {
      console.error('[Agent Resume Approve Error]:', err);
      showToast(`Deployment failed: ${err.message}`, 'error');
    } finally {
      setIsDeploying(false);
    }
  }, [activeChatId, activeSiteId, threadStates, messages, showToast]);

  // Update staged file content (Manual User Edit in Staged Code Preview)
  const updateStagedFileContent = useCallback((fileIndex, newContent) => {
    if (!activeChatId) return;

    // 1. Update in active thread state
    setThreadStates((prev) => {
      const current = prev[activeChatId];
      if (!current?.stagedFiles) return prev;
      const updatedFiles = [...current.stagedFiles];
      if (updatedFiles[fileIndex]) {
        const file = updatedFiles[fileIndex];
        const original = file.original_content !== undefined ? file.original_content : file.content;
        const isModified = newContent !== original;
        updatedFiles[fileIndex] = {
          ...file,
          original_content: original,
          content: newContent,
          is_user_modified: isModified
        };
      }
      return {
        ...prev,
        [activeChatId]: {
          ...current,
          stagedFiles: updatedFiles
        }
      };
    });

    // 2. Also update in messages list for this activeChat
    setMessages((prev) => {
      const chatMsgs = prev[activeChatId];
      if (!chatMsgs) return prev;
      return {
        ...prev,
        [activeChatId]: chatMsgs.map((msg) => {
          if (msg.staged_files && msg.staged_files[fileIndex]) {
            const updatedStaged = [...msg.staged_files];
            const file = updatedStaged[fileIndex];
            const original = file.original_content !== undefined ? file.original_content : file.content;
            const isModified = newContent !== original;
            updatedStaged[fileIndex] = {
              ...file,
              original_content: original,
              content: newContent,
              is_user_modified: isModified
            };
            return { ...msg, staged_files: updatedStaged };
          }
          return msg;
        })
      };
    });
  }, [activeChatId]);

  // Revert a single staged file back to original AI generated content
  const revertStagedFileContent = useCallback((fileIndex) => {
    if (!activeChatId) return;

    setThreadStates((prev) => {
      const current = prev[activeChatId];
      if (!current?.stagedFiles) return prev;
      const updatedFiles = [...current.stagedFiles];
      if (updatedFiles[fileIndex]) {
        const file = updatedFiles[fileIndex];
        const original = file.original_content !== undefined ? file.original_content : file.content;
        updatedFiles[fileIndex] = {
          ...file,
          content: original,
          is_user_modified: false
        };
      }
      return {
        ...prev,
        [activeChatId]: {
          ...current,
          stagedFiles: updatedFiles
        }
      };
    });

    setMessages((prev) => {
      const chatMsgs = prev[activeChatId];
      if (!chatMsgs) return prev;
      return {
        ...prev,
        [activeChatId]: chatMsgs.map((msg) => {
          if (msg.staged_files && msg.staged_files[fileIndex]) {
            const updatedStaged = [...msg.staged_files];
            const file = updatedStaged[fileIndex];
            const original = file.original_content !== undefined ? file.original_content : file.content;
            updatedStaged[fileIndex] = {
              ...file,
              content: original,
              is_user_modified: false
            };
            return { ...msg, staged_files: updatedStaged };
          }
          return msg;
        })
      };
    });

    showToast('Reverted file to original AI code', 'info');
  }, [activeChatId, showToast]);

  // SUBMIT REVISION FEEDBACK
  const submitRevisionFeedback = useCallback(async (feedbackText) => {
    if (!activeChatId || !activeSiteId || !feedbackText.trim()) return;

    // 1. Append user feedback prompt to transcript
    const userFeedbackMsg = {
      id: `msg_feedback_user_${Date.now()}`,
      sender: 'user',
      text: `🔄 **Revision Request:** ${feedbackText}`,
      timestamp: formatTime(new Date()),
      attachments: []
    };

    setMessages((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), userFeedbackMsg]
    }));

    setIsRevising(true);

    try {
      const response = await agentService.requestRevision(activeChatId, activeSiteId, feedbackText.trim());
      const rawStatus = response?.status;
      const latest_message = response?.latest_message || response?.message || '';
      const rawStagedFiles = response?.staged_files || response?.files || [];
      const staged_files = rawStagedFiles.map((f) => ({
        ...f,
        original_content: f.original_content !== undefined ? f.original_content : f.content,
        is_user_modified: false
      }));

      const status = rawStatus === 'completed'
        ? 'completed'
        : (rawStatus === 'interrupted' || (staged_files && staged_files.length > 0) ? 'interrupted' : (rawStatus || 'interrupted'));

      // Update Thread State
      setThreadStates((prev) => ({
        ...prev,
        [activeChatId]: {
          ...(prev[activeChatId] || {}),
          status,
          stagedFiles: staged_files,
          latestMessage: latest_message
        }
      }));

      // Append AI response with revised files
      const aiRevisedMsg = {
        id: `msg_feedback_ai_${Date.now()}`,
        sender: 'assistant',
        text: latest_message || 'I have updated the staged code based on your feedback.',
        timestamp: formatTime(new Date()),
        staged_files: staged_files,
        status: status
      };

      setMessages((prev) => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), aiRevisedMsg]
      }));

      // Update chat item in sidebar
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? {
                ...c,
                status: status,
                lastMessage: latest_message.split('\n')[0].replace(/\*\*/g, '') || c.lastMessage,
                timestamp: formatSmartTimestamp(new Date())
              }
            : c
        )
      );

      showToast('Revised code generated! Check staged files.', 'info');
    } catch (err) {
      console.error('[Agent Resume Feedback Error]:', err);
      showToast(`Revision failed: ${err.message}`, 'error');
    } finally {
      setIsRevising(false);
    }
  }, [activeChatId, activeSiteId, showToast]);

  // Resume thread from Collision Resolution Gate (action: 'overwrite' | 'create_new')
  const resolveCollision = useCallback(async (action) => {
    if (!activeChatId) {
      showToast('No active conversation thread.', 'error');
      return;
    }
    if (!activeSiteId) {
      showToast('No active WordPress site selected.', 'error');
      return;
    }
    if (!['overwrite', 'create_new'].includes(action)) {
      showToast('Invalid collision resolution action.', 'error');
      return;
    }

    const currentThreadState = threadStates[activeChatId];
    const collisionInfo = currentThreadState?.collisionInfo;
    const originalSlug = collisionInfo?.original_slug || collisionInfo?.slug || 'section';
    const suggestedSlug = collisionInfo?.suggested_new_slug || `${originalSlug}-new`;

    const resolutionText = action === 'overwrite'
      ? `⚠️ **Overwrite Section:** Confirmed overwrite of \`${originalSlug}\` on remote WordPress server.`
      : `✨ **Create New Section:** Proceed with suggested slug \`${suggestedSlug}\`.`;

    // 1. Add User Resolution Message immediately to UI
    const userResolutionMsg = {
      id: `msg_collision_user_${Date.now()}`,
      sender: 'user',
      text: resolutionText,
      timestamp: formatTime(new Date()),
      attachments: []
    };

    setMessages((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), userResolutionMsg]
    }));

    setIsResolvingCollision(true);

    try {
      const response = await agentService.resolveCollision(activeChatId, {
        siteId: activeSiteId,
        action
      });

      const rawStatus = response?.status;
      const latest_message = response?.latest_message || response?.message || '';
      const rawStagedFiles = response?.staged_files || response?.files || [];
      const newCollisionInfo = response?.collision_info || null;
      const staged_files = rawStagedFiles.map((f) => ({
        ...f,
        original_content: f.original_content !== undefined ? f.original_content : f.content,
        is_user_modified: false
      }));

      const status = rawStatus === 'collision_detected'
        ? 'collision_detected'
        : rawStatus === 'completed'
        ? 'completed'
        : (rawStatus === 'interrupted' || (staged_files && staged_files.length > 0) ? 'interrupted' : (rawStatus || 'conversational'));

      // Update Thread State
      setThreadStates((prev) => ({
        ...prev,
        [activeChatId]: {
          ...(prev[activeChatId] || {}),
          status,
          collisionInfo: newCollisionInfo,
          stagedFiles: staged_files,
          latestMessage: latest_message
        }
      }));

      // Append Assistant Response
      const aiResponseMsg = {
        id: `msg_collision_ai_${Date.now()}`,
        sender: 'assistant',
        text: latest_message || (status === 'collision_detected' ? 'Another naming collision detected.' : 'Code generated and staged for your review.'),
        timestamp: formatTime(new Date()),
        staged_files: staged_files,
        collision_info: newCollisionInfo,
        status: status
      };

      setMessages((prev) => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] || []), aiResponseMsg]
      }));

      // Update chat item in sidebar
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? {
                ...c,
                status,
                lastMessage: latest_message.split('\n')[0].replace(/\*\*/g, '') || c.lastMessage,
                timestamp: formatSmartTimestamp(new Date())
              }
            : c
        )
      );

      if (status === 'collision_detected') {
        showToast('Naming collision detected.', 'warning');
      } else {
        showToast(action === 'overwrite' ? 'Overwriting confirmed. Generating code...' : 'New section confirmed. Generating code...', 'success');
      }

      return response;
    } catch (err) {
      console.error('Error resolving naming collision:', err);
      showToast(err.message || 'Failed to resolve naming collision.', 'error');
      throw err;
    } finally {
      setIsResolvingCollision(false);
    }
  }, [activeChatId, activeSiteId, threadStates, showToast]);

  const contextValue = useMemo(() => ({
    sites,
    activeSite,
    activeSiteId,
    chats,
    siteChats,
    activeChat,
    activeChatId,
    activeMessages,
    activeThreadState,
    threadStates,
    isGenerating,
    isDeploying,
    isRevising,
    isResolvingCollision,
    isLoadingThreads,
    isLoadingThreadHistory,
    rateLimitCountdown: null,
    isAddSiteModalOpen,
    setIsAddSiteModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    loadSiteThreads,
    selectChat,
    createNewChat,
    deleteChat,
    addSite,
    selectSite,
    disconnectSite,
    reconnectSite,
    deleteSite,
    updateSite,
    updateTargetTheme,
    testSiteConnection,
    sendMessage,
    pauseGeneration,
    approveStagedCode,
    updateStagedFileContent,
    revertStagedFileContent,
    hasUnsavedEdits,
    unsavedEditsCount,
    submitRevisionFeedback,
    resolveCollision,
    showToast,
    chatDrafts: chatDraftsRef.current,
    updateChatDraft,
    getChatDraft,
    clearChatDraft
  }), [
    sites,
    activeSite,
    activeSiteId,
    chats,
    siteChats,
    activeChat,
    activeChatId,
    activeMessages,
    activeThreadState,
    threadStates,
    isGenerating,
    isDeploying,
    isRevising,
    isResolvingCollision,
    isLoadingThreads,
    isLoadingThreadHistory,
    isAddSiteModalOpen,
    setIsAddSiteModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    loadSiteThreads,
    selectChat,
    createNewChat,
    deleteChat,
    addSite,
    selectSite,
    disconnectSite,
    reconnectSite,
    deleteSite,
    updateSite,
    updateTargetTheme,
    testSiteConnection,
    sendMessage,
    pauseGeneration,
    approveStagedCode,
    updateStagedFileContent,
    revertStagedFileContent,
    hasUnsavedEdits,
    unsavedEditsCount,
    submitRevisionFeedback,
    resolveCollision,
    showToast,
    updateChatDraft,
    getChatDraft,
    clearChatDraft
  ]);

  return (
    <SiteContext.Provider value={contextValue}>
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => useContext(SiteContext);
export default SiteContext;
