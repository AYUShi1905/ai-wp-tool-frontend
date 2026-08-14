import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { siteService } from '../services/siteService';
import { Toast } from '../components/common/Toast';

const SiteContext = createContext();

export const SiteProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [activeView, setActiveView] = useState('chat'); // 'chat' | 'sites' | 'profile'
  const [sites, setSites] = useState([]);
  const [activeSiteId, setActiveSiteId] = useState(null);
  
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  
  const [messages, setMessages] = useState({});
  const [isAddSiteModalOpen, setIsAddSiteModalOpen] = useState(false);
  const [isSiteManagementOpen, setIsSiteManagementOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [toast, setToast] = useState(null);

  const navigateTo = (viewName) => {
    setActiveView(viewName);
  };


  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };


  const [disconnectedSiteIds, setDisconnectedSiteIds] = useState(() => {
    try {
      const saved = localStorage.getItem('disconnected_site_ids');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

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
            connection_status: disconnectedSiteIds.includes(site.id) ? 'disconnected' : (site.connection_status || 'connected')
          }));

          setSites(sitesWithStatus);
          setActiveSiteId(sitesWithStatus[0].id);

          // Create a chat session for each real live site
          const initialChatList = sitesWithStatus.map(site => ({
            id: `chat_site_${site.id}`,
            title: site.name || site.siteLabel || 'WordPress Site',
            siteId: site.id,
            lastMessage: `Connected to ${site.name || site.siteLabel || 'Site'}`,
            timestamp: 'Just now'
          }));

          setChats(initialChatList);
          setActiveChatId(initialChatList[0].id);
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

  const activeSite = sites.find(s => s.id === activeSiteId) || sites[0] || null;
  const activeChat = chats.find(c => c.id === activeChatId) || chats[0] || null;

  // Active messages based on activeChatId, fallback to activeSiteId
  const activeMessages = activeChatId
    ? (messages[activeChatId] || [])
    : (activeSiteId ? (messages[activeSiteId] || []) : []);

  const selectChat = (chatId) => {
    setActiveChatId(chatId);
    const chat = chats.find(c => c.id === chatId);
    if (chat && chat.siteId) {
      setActiveSiteId(chat.siteId);
    }
  };

  const selectSite = (siteId) => {
    setActiveSiteId(siteId);
    const existingChat = chats.find(c => c.siteId === siteId);
    if (existingChat) {
      setActiveChatId(existingChat.id);
    } else {
      const siteObj = sites.find(s => s.id === siteId);
      const newChatId = `chat_site_${siteId}_${Date.now()}`;
      const newChat = {
        id: newChatId,
        title: siteObj?.name || siteObj?.siteLabel || 'WordPress Site',
        siteId: siteId,
        lastMessage: 'Session started',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(newChatId);
    }
  };

  const createNewChat = () => {
    const newChatId = `chat_${Date.now()}`;
    const targetSite = activeSite || sites[0] || null;
    const chatTitle = targetSite
      ? `Chat (${targetSite.name || targetSite.siteLabel})`
      : `New Chat ${chats.length + 1}`;

    const newChat = {
      id: newChatId,
      title: chatTitle,
      siteId: targetSite?.id || null,
      lastMessage: 'Chat initialized',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChatId);

    const initText = targetSite
      ? `🎉 Started new chat session for **${targetSite.name || 'Remote Site'}**!\n\nAll actions in this conversation are isolated to this site context. How can I help you?`
      : `🎉 New chat session started! Connect or select a site from top dropdown to begin.`;

    setMessages(prev => ({
      ...prev,
      [newChatId]: [
        {
          id: `msg_init_${Date.now()}`,
          sender: 'assistant',
          text: initText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attachments: []
        }
      ]
    }));

    return newChatId;
  };

  const deleteChat = (chatId) => {
    setChats(prev => {
      const remaining = prev.filter(c => c.id !== chatId);
      if (activeChatId === chatId && remaining.length > 0) {
        setActiveChatId(remaining[0].id);
        if (remaining[0].siteId) setActiveSiteId(remaining[0].siteId);
      } else if (remaining.length === 0) {
        setActiveChatId(null);
      }
      return remaining;
    });

    setMessages(prev => {
      const updated = { ...prev };
      delete updated[chatId];
      return updated;
    });
  };

  const addSite = (newSite) => {
    setSites(prev => [newSite, ...prev]);
    setActiveSiteId(newSite.id);

    const newChatId = `chat_site_${newSite.id}_${Date.now()}`;
    const newChat = {
      id: newChatId,
      title: newSite.name || newSite.siteLabel || 'New Site',
      siteId: newSite.id,
      lastMessage: `Connected via ${(newSite.connection_type || 'SSH').toUpperCase()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChatId);

    setMessages(prev => ({
      ...prev,
      [newChatId]: [
        {
          id: `msg_init_${Date.now()}`,
          sender: 'assistant',
          text: `🎉 Connected to **${newSite.name || 'Remote Site'}** via ${(newSite.connection_type || 'SSH').toUpperCase()} (\`${newSite.wp_root_path}\`)!\n\n` +
                `${newSite.wp_cli_available ? '✅ **WP-CLI Available**' : '⚠️ WP-CLI Unavailable'} | ` +
                `${newSite.acf_active ? '✅ **ACF Active**' : 'ℹ️ ACF Inactive'}\n\n` +
                `All actions and uploaded image files in this session are isolated to this site context. How can I help you?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attachments: []
        }
      ]
    }));
  };

  const updateSite = async (siteId, siteData) => {
    let updated = siteData;
    try {
      const res = await siteService.updateSite(siteId, siteData);
      updated = { ...siteData, ...(res || {}) };
    } catch (err) {
      console.warn('Backend update failed, saved locally:', err.message);
    }

    // 1. Update sites array in context
    setSites(prev => prev.map(s => s.id === siteId ? { ...s, ...updated } : s));

    // 2. Instantly update sidebar chat list titles for this site
    if (updated.name || updated.siteLabel) {
      const newTitle = updated.name || updated.siteLabel;
      setChats(prev => prev.map(c => {
        if (c.siteId === siteId) {
          return { ...c, title: newTitle };
        }
        return c;
      }));
    }

    return updated;
  };



  const updateTargetTheme = async (siteId, targetTheme) => {
    try {
      const updated = await siteService.setTargetTheme(siteId, targetTheme);
      setSites(prev => prev.map(s => s.id === siteId ? { ...s, ...updated, target_theme: targetTheme } : s));
      return updated;
    } catch (err) {
      console.error('Failed to set target theme:', err.message);
      throw err;
    }
  };


  const testSiteConnection = async (siteId) => {
    try {
      const res = await siteService.testConnection(siteId);
      setSites(prev => prev.map(s => {
        if (s.id === siteId) {
          return {
            ...s,
            wp_cli_available: res.wp_cli_available,
            acf_active: res.acf_active,
            connection_status: res.status === 'success' ? 'connected' : 'failed'
          };
        }
        return s;
      }));
      return res;
    } catch (err) {
      console.error('Failed to test connection:', err.message);
      throw err;
    }
  };

  const disconnectSite = (siteId) => {
    const updatedIds = Array.from(new Set([...disconnectedSiteIds, siteId]));
    setDisconnectedSiteIds(updatedIds);
    try {
      localStorage.setItem('disconnected_site_ids', JSON.stringify(updatedIds));
    } catch (e) {}

    setSites(prev => prev.map(s => {
      if (s.id === siteId) {
        return { ...s, connection_status: 'disconnected' };
      }
      return s;
    }));

    const targetSite = sites.find(s => s.id === siteId);
    const siteName = targetSite?.name || targetSite?.siteLabel || 'Site';
    showToast(`Disconnected "${siteName}". Chat history is now read-only.`, 'info');
  };

  const reconnectSite = async (siteId) => {
    const updatedIds = disconnectedSiteIds.filter(id => id !== siteId);
    setDisconnectedSiteIds(updatedIds);
    try {
      localStorage.setItem('disconnected_site_ids', JSON.stringify(updatedIds));
    } catch (e) {}

    setSites(prev => prev.map(s => {
      if (s.id === siteId) {
        return { ...s, connection_status: 'connected' };
      }
      return s;
    }));

    const targetSite = sites.find(s => s.id === siteId);
    const siteName = targetSite?.name || targetSite?.siteLabel || 'Site';
    showToast(`Reconnected to "${siteName}"! AI actions restored.`, 'success');

    // Optionally test connection in background to refresh capabilities
    try {
      await testSiteConnection(siteId);
    } catch (e) {
      // Ignored
    }
  };

  const deleteSite = async (siteId) => {
    try {
      await siteService.deleteSite(siteId);
    } catch (err) {
      console.error('Failed to delete site on backend:', err.message);
    }

    // Clean up disconnected IDs
    const updatedIds = disconnectedSiteIds.filter(id => id !== siteId);
    setDisconnectedSiteIds(updatedIds);
    try {
      localStorage.setItem('disconnected_site_ids', JSON.stringify(updatedIds));
    } catch (e) {}

    // Remove site
    setSites(prev => prev.filter(s => s.id !== siteId));

    // Remove associated chats and their messages
    const chatsToDelete = chats.filter(c => c.siteId === siteId);
    setChats(prev => prev.filter(c => c.siteId !== siteId));
    setMessages(prev => {
      const updated = { ...prev };
      chatsToDelete.forEach(c => {
        delete updated[c.id];
      });
      return updated;
    });

    if (activeSiteId === siteId) {
      const remaining = sites.filter(s => s.id !== siteId);
      const nextSite = remaining[0] || null;
      setActiveSiteId(nextSite?.id || null);
      const nextChat = chats.find(c => c.siteId === nextSite?.id);
      setActiveChatId(nextChat?.id || null);
    }

    showToast('Site connection removed permanently.', 'info');
  };

  const sendMessage = (text, attachments = []) => {
    if (activeSite?.connection_status === 'disconnected') {
      showToast('This site is disconnected. Reconnect to send messages.', 'error');
      return;
    }

    const targetChatId = activeChatId || `chat_${Date.now()}`;

    // If no active chat existed, create one automatically
    if (!activeChatId) {
      const targetSite = activeSite || sites[0] || null;
      const newChat = {
        id: targetChatId,
        title: targetSite ? `Chat (${targetSite.name || targetSite.siteLabel})` : 'New Conversation',
        siteId: targetSite?.id || null,
        lastMessage: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(targetChatId);
    }

    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: attachments
    };

    setMessages(prev => ({
      ...prev,
      [targetChatId]: [...(prev[targetChatId] || []), userMsg]
    }));

    // Update lastMessage in chat list
    setChats(prev => prev.map(c => {
      if (c.id === targetChatId) {
        return {
          ...c,
          lastMessage: text || (attachments.length > 0 ? `${attachments.length} attachment(s)` : 'Message sent'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return c;
    }));

    setTimeout(() => {
      let aiResponseText = activeSite
        ? `Targeting **${activeSite.name || activeSite.siteLabel}** at \`${activeSite.wp_root_path || '/var/www/html'}\`.`
        : `No active site connected yet. Connect a WordPress site via top right "Add Site".`;
      
      if (attachments.length > 0) {
        aiResponseText += `\n\nI processed your ${attachments.length} attached image(s) (\`${attachments.map(a => a.name).join(', ')}\`). Would you like me to upload them to your WordPress media directory?`;
      } else if (activeSite) {
        aiResponseText += `\n\nExecuting WP-CLI command on host \`${activeSite.host || 'remote-host'}\` as \`${activeSite.username || 'admin'}\`. Done!`;
      }

      const aiMsg = {
        id: `msg_ai_${Date.now()}`,
        sender: 'assistant',
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachments: []
      };

      setMessages(prev => ({
        ...prev,
        [targetChatId]: [...(prev[targetChatId] || []), aiMsg]
      }));

      // Update chat lastMessage after AI response
      setChats(prev => prev.map(c => {
        if (c.id === targetChatId) {
          return {
            ...c,
            lastMessage: aiResponseText.split('\n')[0].replace(/\*\*/g, ''),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        }
        return c;
      }));
    }, 1000);
  };

  return (
    <SiteContext.Provider
      value={{
        activeView,
        setActiveView,
        navigateTo,
        sites,
        activeSite,
        activeSiteId,
        chats,
        activeChat,
        activeChatId,
        activeMessages,
        isAddSiteModalOpen,
        setIsAddSiteModalOpen,
        isSiteManagementOpen,
        setIsSiteManagementOpen,
        isSidebarOpen,
        setIsSidebarOpen,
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
        showToast
      }}
    >

      {children}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </SiteContext.Provider>
  );
};


export const useSite = () => useContext(SiteContext);


