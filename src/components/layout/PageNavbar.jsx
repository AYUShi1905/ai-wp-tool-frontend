import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Sun, Moon, Plus, ArrowLeft } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSite } from '../../context/SiteContext';

export const PageNavbar = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { setIsAddSiteModalOpen } = useSite();

  return (
    <header className="h-16 bg-white dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border px-4 sm:px-6 flex items-center justify-between shrink-0 z-30 shadow-subtle transition-colors duration-150">
      {/* Left Section: Brand Logo & Title */}
      <div className="flex items-center gap-6">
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
            <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">WordPress Multi-Site Management</span>
          </div>
        </div>
      </div>

      {/* Right Section: Actions */}
      <div className="flex items-center gap-2.5">
        {/* Quick "Back to Chat" Button */}
        <button
          onClick={() => navigate('/chat')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-600/20 hover:bg-brand-100 dark:hover:bg-brand-600 text-brand-700 dark:text-brand-300 hover:text-brand-800 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shadow-subtle cursor-pointer"
          title="Return to AI Chat Workspace"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back to AI Chat</span>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all cursor-pointer"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {/* Add Site Modal Button */}
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add Site</span>
        </button>
      </div>
    </header>
  );
};
