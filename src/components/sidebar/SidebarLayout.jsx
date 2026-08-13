import React, { useState } from 'react';
import { MessageSquare, Plus, Shield, X, Trash2, Globe, LogOut, User as UserIcon } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { UserProfileModal } from '../user/UserProfileModal';
import { SignOutConfirmModal } from '../auth/SignOutConfirmModal';

export const SidebarLayout = () => {
  const { 
    activeView,
    navigateTo,
    sites,
    chats = [], 
    activeChatId, 
    selectChat, 
    createNewChat, 
    deleteChat, 
    isSidebarOpen, 
    setIsSidebarOpen 
  } = useSite();

  const { user, logout } = useAuth();
  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  if (!isSidebarOpen) return null;

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-30 lg:hidden"
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar Container */}
      <aside className="fixed lg:static inset-y-0 left-0 z-40 w-72 bg-dark-surface border-r border-dark-border flex flex-col justify-between transition-all duration-300">
        
        {/* Top Header */}
        <div className="p-4 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-brand-500/10 text-brand-400 rounded-lg border border-brand-500/20">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Workspace Nav
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 text-slate-400 hover:text-white rounded-lg lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Primary Page Navigation Tabs */}
        <div className="p-3 pb-2 space-y-1 border-b border-dark-border">
          <button
            onClick={() => navigateTo('chat')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'chat'
                ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-white hover:bg-dark-card border border-transparent'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>AI Command Chat</span>
          </button>

          <button
            onClick={() => navigateTo('sites')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeView === 'sites'
                ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-white hover:bg-dark-card border border-transparent'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Site Operations Center</span>
          </button>
        </div>

        {/* Start New Chat Action Button */}
        <div className="p-3 pb-1">
          <button
            onClick={() => {
              createNewChat();
              navigateTo('chat');
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-dark-card hover:bg-slate-800/80 border border-dark-border hover:border-slate-700 text-slate-200 hover:text-white font-medium text-xs shadow-sm transition-all group"
          >
            <Plus className="w-4 h-4 text-brand-400 group-hover:scale-110 transition-transform duration-200" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Simple Chat Lists */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Recent Chats ({chats.length})
          </div>

          {chats.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              No chat history yet.
            </div>
          ) : (
            chats.map((chat) => {
              const isSelected = activeChatId === chat.id && activeView === 'chat';
              const associatedSite = sites.find(s => s.id === chat.siteId);

              return (
                <div
                  key={chat.id}
                  onClick={() => {
                    selectChat(chat.id);
                    navigateTo('chat');
                  }}
                  className={`group relative w-full flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-brand-600/15 border border-brand-500/30 text-white shadow-sm'
                      : 'hover:bg-dark-card text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >

                  <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-800/80 text-slate-400'}`}>
                    <MessageSquare className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {chat.title}
                      </p>
                      {chat.timestamp && (
                        <span className="text-[9px] text-slate-500 shrink-0 font-mono">
                          {chat.timestamp}
                        </span>
                      )}
                    </div>
                    
                    {chat.lastMessage && (
                      <p className="text-[11px] text-slate-400 truncate mt-0.5 font-normal">
                        {chat.lastMessage}
                      </p>
                    )}

                    {associatedSite && (
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[9px] bg-slate-800/80 text-slate-400 px-1.5 py-0.2 rounded font-mono truncate max-w-[140px]">
                          {associatedSite.name || associatedSite.siteLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  {chats.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(chat.id);
                      }}
                      title="Delete conversation"
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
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
        <div className="p-3 border-t border-dark-border bg-dark-card/30 space-y-2">
          <div className="flex items-center justify-between p-2 rounded-xl bg-dark-card border border-dark-border">
            <button
              onClick={() => navigateTo('profile')}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left p-1 rounded-lg hover:bg-slate-800/60 transition-colors group"
              title="Open Account Profile Page"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.full_name || user.name}
                  className="w-8 h-8 rounded-xl object-cover ring-2 ring-dark-border group-hover:ring-brand-500 transition-all shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-slate-800 group-hover:bg-brand-600/20 text-slate-300 group-hover:text-brand-300 flex items-center justify-center text-xs font-bold ring-2 ring-dark-border group-hover:ring-brand-500/50 transition-all shrink-0">
                  {user?.full_name?.[0] || user?.name?.[0] || 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate group-hover:text-brand-300 transition-colors">
                  {user?.full_name || user?.name || 'User Account'}
                </p>
                <p className="text-[10px] text-slate-400 font-mono truncate">
                  {user?.email || 'Profile Details'}
                </p>
              </div>
            </button>

            <button
              onClick={() => setIsSignOutModalOpen(true)}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors shrink-0"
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


