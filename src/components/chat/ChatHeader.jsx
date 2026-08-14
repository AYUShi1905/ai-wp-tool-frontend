import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, Bot, Settings, ArrowLeft } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { SiteSelectorDropdown } from '../site/SiteSelectorDropdown';

export const ChatHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, setIsSidebarOpen, setIsAddSiteModalOpen } = useSite();
  const { user } = useAuth();

  const isChatView = location.pathname.startsWith('/chat') || location.pathname === '/';
  const isSitesView = location.pathname.startsWith('/sites');
  const isProfileView = location.pathname === '/profile';

  return (
    <header className="h-16 bg-dark-surface border-b border-dark-border px-3 sm:px-4 flex items-center justify-between shrink-0 z-30 shadow-xs">
      
      {/* Left Section: Sidebar Toggle & Brand */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-dark-card rounded-lg border border-transparent hover:border-dark-border transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div 
          onClick={() => navigate('/chat')}
          className="flex items-center gap-2 cursor-pointer group"
          title="Return to AI Chat"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center shadow-md shadow-brand-600/30 group-hover:scale-105 transition-transform shrink-0">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold text-white tracking-tight group-hover:text-brand-300 transition-colors">
                AI Multi-Site Tool
              </span>
              <span className="text-[10px] bg-brand-500/20 text-brand-300 px-1.5 py-0.2 rounded font-semibold uppercase">
                WP Core
              </span>
            </div>
            <span className="text-[10px] text-slate-400 hidden sm:inline">Isolated Site Command Center</span>
          </div>
        </div>
      </div>

      {/* Center Section: Page Breadcrumb when viewing Settings/Profile */}
      {!isChatView && (
        <div className="flex items-center justify-center">
          {isSitesView ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-dark-bg/80 border border-dark-border rounded-xl text-xs text-slate-300 font-semibold">
              <span className="text-brand-400 font-mono text-[10px] uppercase">Workspace</span>
              <span className="text-slate-600">/</span>
              <span className="text-white">Site Management</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 bg-dark-bg/80 border border-dark-border rounded-xl text-xs text-slate-300 font-semibold">
              <span className="text-brand-400 font-mono text-[10px] uppercase">Workspace</span>
              <span className="text-slate-600">/</span>
              <span className="text-white">User Profile & Account</span>
            </div>
          )}
        </div>
      )}

      {/* Right Section: Actions, Site Selector & Settings */}
      <div className="flex items-center gap-2">
        {/* Dynamic Action: "Back to Chat" when viewing Settings/Profile */}
        {!isChatView ? (
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </button>
        ) : (
          <>
            {/* Active Isolated Site Selector Dropdown */}
            <SiteSelectorDropdown />

            {/* Site Operations Settings Icon */}
            <button
              onClick={() => navigate('/sites')}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-dark-card rounded-lg border border-dark-border transition-all"
              title="Site Operations & Settings"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {/* Add Site Button */}
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add Site</span>
        </button>
      </div>

    </header>
  );
};
