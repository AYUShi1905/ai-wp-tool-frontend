import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  LogOut, 
  X,
  Layers,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { SignOutConfirmModal } from '../auth/SignOutConfirmModal';
import { DeleteChatConfirmModal } from '../chat/DeleteChatConfirmModal';
import { UnsavedEditsModal } from '../chat/UnsavedEditsModal';
import { formatSmartTimestamp } from '../../utils/dateTimeHelper';

export const SidebarLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    sites, 
    activeSite,
    activeSiteId,
    siteChats = [], 
    activeChat,
    activeChatId, 
    activeThreadState,
    hasUnsavedEdits,
    loadSiteThreads,
    selectChat, 
    createNewChat, 
    deleteChat, 
    isSidebarOpen, 
    setIsSidebarOpen 
  } = useSite();

  const { user, logout } = useAuth();
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);
  const [isDeletingChat, setIsDeletingChat] = useState(false);
  const [isUnsavedModalOpen, setIsUnsavedModalOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const isProfileActive = location.pathname === '/profile';
  const isChatActive = location.pathname.startsWith('/chat') || location.pathname === '/';

  // Close sidebar on Escape key when on mobile screens
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSidebarOpen && window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setIsSidebarOpen]);

  const handleStartNewChat = () => {
    if (hasUnsavedEdits) {
      setPendingNavigation({ type: 'new' });
      setIsUnsavedModalOpen(true);
      return;
    }
    const newId = createNewChat();
    navigate(newId ? `/chat/${newId}` : '/chat');
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectChat = (chatId) => {
    if (chatId === activeChatId) return;
    if (hasUnsavedEdits) {
      setPendingNavigation({ type: 'chat', chatId });
      setIsUnsavedModalOpen(true);
      return;
    }
    selectChat(chatId);
    navigate(`/chat/${chatId}`);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleConfirmSwitch = () => {
    setIsUnsavedModalOpen(false);
    if (!pendingNavigation) return;
    if (pendingNavigation.type === 'chat') {
      selectChat(pendingNavigation.chatId);
      navigate(`/chat/${pendingNavigation.chatId}`);
    } else if (pendingNavigation.type === 'new') {
      const newId = createNewChat();
      navigate(newId ? `/chat/${newId}` : '/chat');
    }
    setPendingNavigation(null);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  if (!isSidebarOpen) return null;

  const isSiteDisconnected = activeSite?.connection_status === 'disconnected';

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-30 lg:hidden"
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Container */}
      <aside className="fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white dark:bg-dark-surface border-r border-slate-200 dark:border-dark-border flex flex-col justify-between transition-all duration-300 shadow-subtle lg:shadow-none">
        
        {/* Top Conversations Header & New Chat Button */}
        <div className="p-3 pb-2 border-b border-slate-200/80 dark:border-dark-border">
          <div className="flex items-center justify-between pb-2 px-1 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
            <div className="flex items-center gap-1.5">
              <span>Conversations</span>
              <span className="text-[10px] font-mono">({siteChats.length})</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg lg:hidden"
              title="Close Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* New Chat Button */}
          <button
            onClick={handleStartNewChat}
            disabled={!activeSite || isSiteDisconnected}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-dark-surface/80 border border-slate-200 hover:border-slate-300 dark:border-dark-border dark:hover:border-dark-borderStrong text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white font-medium text-xs shadow-xs transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 text-brand-600 dark:text-brand-400 group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Site-Isolated Chat List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {!activeSite ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-dark-card/20 rounded-xl border border-dashed border-slate-200 dark:border-dark-border mt-2">
              No site connected. Connect a site to view conversations.
            </div>
          ) : siteChats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-dark-card/20 rounded-xl border border-dashed border-slate-200 dark:border-dark-border mt-2 space-y-2">
              {!isChatActive ? (
                <>
                  <p>Conversations not loaded</p>
                  <button
                    onClick={() => loadSiteThreads && loadSiteThreads(activeSite?.id)}
                    className="mt-1 block mx-auto text-brand-600 dark:text-brand-400 font-semibold hover:underline cursor-pointer"
                  >
                    Load Conversations
                  </button>
                </>
              ) : (
                <>
                  <p>No conversations for this site yet.</p>
                  {isSiteDisconnected ? (
                    <button
                      onClick={() => navigate(`/sites/${activeSite.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold transition-colors mx-auto cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reconnect Server Settings</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleStartNewChat}
                      className="mt-1 block mx-auto text-brand-600 dark:text-brand-400 font-semibold hover:underline cursor-pointer"
                    >
                      + Start New Chat
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            siteChats.map((chat) => {
              const isSelected = isChatActive && activeChatId === chat.id;

              return (
                <div
                  key={chat.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select conversation: ${chat.title}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => handleSelectChat(chat.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectChat(chat.id);
                    }
                  }}
                  className={`group relative w-full flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    isSelected
                      ? 'bg-brand-50 dark:bg-brand-600/15 border border-brand-200 dark:border-brand-500/30 text-brand-950 dark:text-white shadow-xs'
                      : 'hover:bg-slate-100 dark:hover:bg-dark-card text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                    isSelected 
                      ? 'bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300' 
                      : 'bg-slate-100 text-slate-500 dark:bg-dark-card dark:text-dark-muted'
                  }`}>
                    {chat.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : chat.status === 'interrupted' ? (
                      <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <MessageSquare className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs font-semibold truncate ${isSelected ? 'text-brand-900 dark:text-white' : 'text-slate-800 dark:text-slate-300'}`}>
                        {chat.title}
                      </p>
                      {chat.timestamp && (
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 shrink-0 font-mono">
                          {formatSmartTimestamp(chat.timestamp)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {chat.status === 'interrupted' && (
                        <span className="text-[8px] font-mono uppercase font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 shrink-0">
                          Staged
                        </span>
                      )}
                      {chat.status === 'completed' && (
                        <span className="text-[8px] font-mono uppercase font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 shrink-0">
                          Deployed
                        </span>
                      )}
                      {chat.lastMessage && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-normal">
                          {chat.lastMessage}
                        </p>
                      )}
                    </div>
                  </div>

                  {siteChats.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setChatToDelete(chat);
                      }}
                      title="Delete conversation"
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer: User Profile & Sign Out */}
        <div className="p-3 border-t border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-dark-card/30 space-y-2">
          <div className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
            isProfileActive
              ? 'bg-brand-50 border-brand-300 dark:bg-brand-600/15 dark:border-brand-500/40 text-brand-900 dark:text-white shadow-xs'
              : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border'
          }`}>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-card/60 transition-colors group"
              title="Open Account Profile Page"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.full_name || user.name}
                  className="w-8 h-8 rounded-xl object-cover ring-2 ring-slate-200 dark:ring-dark-border group-hover:ring-brand-500 transition-all shrink-0"
                />
              ) : (
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ring-2 transition-all shrink-0 ${
                  isProfileActive
                    ? 'bg-brand-600 text-white ring-brand-400'
                    : 'bg-slate-100 dark:bg-dark-card text-slate-700 dark:text-slate-300 group-hover:bg-brand-100 group-hover:text-brand-700 dark:group-hover:bg-brand-600/20 dark:group-hover:text-brand-300 ring-slate-200 dark:ring-dark-border group-hover:ring-brand-500/50'
                }`}>
                  {user?.full_name?.[0] || user?.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-semibold truncate transition-colors ${
                  isProfileActive ? 'text-brand-900 dark:text-white' : 'text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-300'
                }`}>
                  {user?.full_name || user?.name || 'User Account'}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                  {user?.email || 'Profile Details'}
                </p>
              </div>
            </button>

            <button
              onClick={() => setIsSignOutModalOpen(true)}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Sign-Out Confirmation Modal */}
      <SignOutConfirmModal
        isOpen={isSignOutModalOpen}
        onClose={() => setIsSignOutModalOpen(false)}
        onConfirm={logout}
      />

      {/* Delete Chat Confirmation Modal */}
      <DeleteChatConfirmModal
        isOpen={Boolean(chatToDelete)}
        onClose={() => {
          if (!isDeletingChat) setChatToDelete(null);
        }}
        isLoading={isDeletingChat}
        onConfirm={async () => {
          if (!chatToDelete || isDeletingChat) return;
          setIsDeletingChat(true);
          try {
            const isDeletingActive = activeChatId === chatToDelete.id;
            const targetId = chatToDelete.id;
            const nextId = await deleteChat(targetId);
            setChatToDelete(null);
            if (isDeletingActive) {
              navigate(nextId ? `/chat/${nextId}` : '/chat', { replace: true });
            }
          } finally {
            setIsDeletingChat(false);
          }
        }}
        chatTitle={chatToDelete?.title}
      />

      {/* Unsaved Staged Code Edits Warning Modal */}
      <UnsavedEditsModal
        isOpen={isUnsavedModalOpen}
        onClose={() => {
          setIsUnsavedModalOpen(false);
          setPendingNavigation(null);
        }}
        onConfirm={handleConfirmSwitch}
        actionType="switch_chat"
        chatTitle={activeChat?.title || 'Current Section'}
        modifiedFileNames={
          activeThreadState?.stagedFiles
            ?.filter((f) => f.is_user_modified)
            ?.map((f) => f.path.split('/').pop() || f.path) || []
        }
      />
    </>
  );
};
