import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  Globe, 
  LogOut, 
  Lock, 
  X,
  Layers,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { SignOutConfirmModal } from '../auth/SignOutConfirmModal';

export const SidebarLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    sites, 
    activeSite,
    activeSiteId,
    siteChats = [], 
    activeChatId, 
    selectChat, 
    createNewChat, 
    deleteChat, 
    isSidebarOpen, 
    setIsSidebarOpen 
  } = useSite();

  const { user, logout } = useAuth();
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  const isProfileActive = location.pathname === '/profile';
  const isChatActive = location.pathname.startsWith('/chat') || location.pathname === '/';

  if (!isSidebarOpen) return null;

  const isSiteDisconnected = activeSite?.connection_status === 'disconnected';

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-30 lg:hidden"
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar Container */}
      <aside className="fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white dark:bg-dark-surface border-r border-slate-200 dark:border-dark-border flex flex-col justify-between transition-all duration-300 shadow-subtle lg:shadow-none">
        
        {/* Top Header & Active Site Scoping Banner */}
        <div>
          <div className="p-4 border-b border-slate-200 dark:border-dark-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-lg border border-brand-200 dark:border-brand-500/20">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Section Chats
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Site Context Banner */}
          {activeSite ? (
            <div className="px-3.5 py-2.5 bg-slate-50/80 dark:bg-dark-card/50 border-b border-slate-200 dark:border-dark-border flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`p-1.5 rounded-lg shrink-0 ${
                  isSiteDisconnected 
                    ? 'bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30' 
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30'
                }`}>
                  {isSiteDisconnected ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                      Active Site
                    </span>
                    {isSiteDisconnected && (
                      <span className="text-[8px] uppercase font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/20 px-1 rounded">
                        Paused
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {activeSite.name || activeSite.siteLabel}
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 font-bold px-2 py-0.5 rounded-full border border-brand-200 dark:border-brand-500/25 font-mono shrink-0">
                {siteChats.length}
              </span>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-dark-card/50 border-b border-slate-200 dark:border-dark-border text-center">
              <p className="text-xs text-slate-500">No site selected</p>
            </div>
          )}

          {/* Start New Section Chat Button */}
          <div className="p-3 pb-1">
            <button
              onClick={() => {
                const newId = createNewChat();
                navigate(newId ? `/chat/${newId}` : '/chat');
              }}
              disabled={!activeSite || isSiteDisconnected}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 hover:border-slate-300 dark:border-dark-border dark:hover:border-slate-700 text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white font-medium text-xs shadow-xs transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform duration-200" />
              <span>New Section Chat</span>
            </button>
          </div>
        </div>

        {/* Site-Isolated Chat List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-2 py-1 flex items-center justify-between text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
            <span>Conversations</span>
            <span>({siteChats.length})</span>
          </div>

          {!activeSite ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-dark-card/20 rounded-xl border border-dashed border-slate-200 dark:border-dark-border mt-2">
              No site connected. Connect a site to view conversations.
            </div>
          ) : siteChats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-dark-card/20 rounded-xl border border-dashed border-slate-200 dark:border-dark-border mt-2">
              No conversations for this site yet.
              <button
                onClick={() => {
                  const newId = createNewChat();
                  navigate(newId ? `/chat/${newId}` : '/chat');
                }}
                className="mt-2 block mx-auto text-brand-600 dark:text-brand-400 font-semibold hover:underline"
              >
                + Start New Section
              </button>
            </div>
          ) : (
            siteChats.map((chat) => {
              const isSelected = isChatActive && activeChatId === chat.id;

              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    selectChat(chat.id);
                    navigate(`/chat/${chat.id}`);
                  }}
                  className={`group relative w-full flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-brand-50 dark:bg-brand-600/15 border border-brand-200 dark:border-brand-500/30 text-brand-950 dark:text-white shadow-xs'
                      : 'hover:bg-slate-100 dark:hover:bg-dark-card text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                    isSelected 
                      ? 'bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300' 
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400'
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
                          {chat.timestamp}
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
                        deleteChat(chat.id);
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
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors group"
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
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-brand-100 group-hover:text-brand-700 dark:group-hover:bg-brand-600/20 dark:group-hover:text-brand-300 ring-slate-200 dark:ring-dark-border group-hover:ring-brand-500/50'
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
    </>
  );
};
