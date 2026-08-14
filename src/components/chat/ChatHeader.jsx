import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, Bot, Settings, ArrowLeft, Sun, Moon } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SiteSelectorDropdown } from '../site/SiteSelectorDropdown';

export const ChatHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, setIsSidebarOpen, setIsAddSiteModalOpen } = useSite();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const isChatView = location.pathname.startsWith('/chat') || location.pathname === '/';
  const isSitesView = location.pathname.startsWith('/sites');
  const isProfileView = location.pathname === '/profile';

  return (
    <header className="h-16 bg-white dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border px-3 sm:px-4 flex items-center justify-between shrink-0 z-30 shadow-subtle transition-colors duration-150">
      
      {/* Left Section: Sidebar Toggle & Brand */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-dark-border transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div 
          onClick={() => navigate('/chat')}
          className="flex items-center gap-2.5 cursor-pointer group"
          title="Return to AI Chat"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform shrink-0">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                AI Multi-Site Tool
              </span>
              <span className="text-[10px] bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 border border-brand-200 dark:border-brand-500/20 px-1.5 py-0.2 rounded font-semibold uppercase">
                WP Core
              </span>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">Isolated Site Command Center</span>
          </div>
        </div>
      </div>

      {/* Center Section: Page Breadcrumb when viewing Settings/Profile */}
      {!isChatView && (
        <div className="flex items-center justify-center">
          {isSitesView ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100/80 dark:bg-dark-bg/80 border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-700 dark:text-slate-300 font-semibold">
              <span className="text-brand-600 dark:text-brand-400 font-mono text-[10px] uppercase">Workspace</span>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <span className="text-slate-900 dark:text-white">Site Management</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100/80 dark:bg-dark-bg/80 border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-700 dark:text-slate-300 font-semibold">
              <span className="text-brand-600 dark:text-brand-400 font-mono text-[10px] uppercase">Workspace</span>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <span className="text-slate-900 dark:text-white">User Profile & Account</span>
            </div>
          )}
        </div>
      )}

      {/* Right Section: Actions, Site Selector, Theme Switcher & Settings */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle Button (Light/Dark) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {/* Dynamic Action: "Back to Chat" when viewing Settings/Profile */}
        {!isChatView ? (
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-600/20 hover:bg-brand-100 dark:hover:bg-brand-600 text-brand-700 dark:text-brand-300 hover:text-brand-800 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shadow-subtle"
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
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all"
              title="Site Operations & Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Add Site Button */}
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add Site</span>
        </button>
      </div>

    </header>
  );
};
