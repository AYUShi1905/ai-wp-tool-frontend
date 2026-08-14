import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Plus, Bot, Settings, Sun, Moon } from 'lucide-react';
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

  return (
    <header className="h-16 bg-white dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border px-3 sm:px-4 flex items-center justify-between shrink-0 z-30 shadow-subtle transition-colors duration-150">
      
      {/* Left Section: Sidebar Toggle & Brand */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-dark-border transition-colors"
          title="Toggle Chat Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div 
          onClick={() => navigate('/chat')}
          className="flex items-center gap-2.5 cursor-pointer group"
          title="AI Chat"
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
            <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">AI Agent Workspace</span>
          </div>
        </div>
      </div>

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

        {/* Active Isolated Site Selector Dropdown */}
        <SiteSelectorDropdown />

        {/* Site Operations Settings Icon */}
        <button
          onClick={() => navigate('/sites')}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all"
          title="Open Site Management Page"
        >
          <Settings className="w-4 h-4" />
        </button>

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
