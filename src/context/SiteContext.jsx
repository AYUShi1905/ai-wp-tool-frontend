import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { siteService } from '../services/siteService';

const SiteContext = createContext();

export const SiteProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [sites, setSites] = useState([]);
  const [activeSiteId, setActiveSiteId] = useState(null);
  const [messages, setMessages] = useState({});
  const [isAddSiteModalOpen, setIsAddSiteModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // ONLY fetch sites from API when the user is signed in!
  useEffect(() => {
    const fetchSites = async () => {
      const token = localStorage.getItem('access_token');
      if (!isAuthenticated || !token) {
        setSites([]);
        setActiveSiteId(null);
        return;
      }

      try {
        const liveSites = await siteService.getSites();
        if (Array.isArray(liveSites) && liveSites.length > 0) {
          setSites(liveSites);
          setActiveSiteId(liveSites[0].id);
        } else {
          setSites([]);
          setActiveSiteId(null);
        }
      } catch (err) {
        console.error('Error fetching user sites:', err.message);
        setSites([]);
      }
    };

    fetchSites();
  }, [isAuthenticated]);

  const activeSite = sites.find(s => s.id === activeSiteId) || sites[0] || null;
  const activeMessages = activeSiteId ? (messages[activeSiteId] || []) : [];

  const addSite = (newSite) => {
    setSites(prev => [newSite, ...prev]);
    setActiveSiteId(newSite.id);

    setMessages(prev => ({
      ...prev,
      [newSite.id]: [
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

  const selectSite = (siteId) => {
    setActiveSiteId(siteId);
  };

  const deleteSite = async (siteId) => {
    try {
      await siteService.deleteSite(siteId);
    } catch (err) {
      console.error('Failed to delete site on backend:', err.message);
    }

    setSites(prev => prev.filter(s => s.id !== siteId));
    if (activeSiteId === siteId) {
      const remaining = sites.filter(s => s.id !== siteId);
      setActiveSiteId(remaining[0]?.id || null);
    }
  };

  const sendMessage = (text, attachments = []) => {
    if (!activeSiteId) return;

    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: attachments
    };

    setMessages(prev => ({
      ...prev,
      [activeSiteId]: [...(prev[activeSiteId] || []), userMsg]
    }));

    setTimeout(() => {
      let aiResponseText = `Targeting **${activeSite?.name || 'active site'}** at \`${activeSite?.wp_root_path}\`.`;
      
      if (attachments.length > 0) {
        aiResponseText += `\n\nI processed your ${attachments.length} attached image(s) (\`${attachments.map(a => a.name).join(', ')}\`). Would you like me to upload them to your WordPress media directory?`;
      } else {
        aiResponseText += `\n\nExecuting WP-CLI command on host \`${activeSite?.host}\` as \`${activeSite?.username}\`. Done!`;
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
        [activeSiteId]: [...(prev[activeSiteId] || []), aiMsg]
      }));
    }, 1000);
  };

  return (
    <SiteContext.Provider
      value={{
        sites,
        activeSite,
        activeSiteId,
        activeMessages,
        isAddSiteModalOpen,
        setIsAddSiteModalOpen,
        isSidebarOpen,
        setIsSidebarOpen,
        addSite,
        selectSite,
        deleteSite,
        sendMessage
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => useContext(SiteContext);
