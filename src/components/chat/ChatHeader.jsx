import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, Bot, Sun, Moon, History, Layers, ExternalLink, 
  Globe, LayoutDashboard, ChevronDown, SlidersHorizontal, Settings 
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SiteSelectorDropdown } from '../site/SiteSelectorDropdown';
import { getWpAdminUrl, getLiveSiteUrl } from '../../utils/validationHelper';

export const ChatHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, setIsSidebarOpen, setIsAddSiteModalOpen, activeSite } = useSite();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const toolsMenuRef = useRef(null);

  const wpAdminUrl = getWpAdminUrl(activeSite?.url);
  const liveSiteUrl = getLiveSiteUrl(activeSite?.url);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target)) {
        setIsToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
          role="button"
          tabIndex={0}
          aria-label="Navigate to AI Chat"
          onClick={() => navigate('/chat')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/chat');
            }
          }}
          className="flex items-center gap-2.5 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-xl p-0.5"
          title="AI Chat"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:shadow-lg transition-shadow shrink-0">
            <Bot className="w-4.5 h-4.5" />
          </div>
          <div className="flex items-center">
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              AI Multi-Site Tool
            </span>
          </div>
        </div>
      </div>

      {/* Right Section: Theme Toggle, Site Selector, and Site Tools */}
      <div className="flex items-center gap-2">
        {/* Darkmode / Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all cursor-pointer"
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

        {/* Site Tools Dropdown (Bundled Actions for Active Site) */}
        <div className="relative" ref={toolsMenuRef}>
          <button
            type="button"
            onClick={() => setIsToolsOpen(!isToolsOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer shadow-xs group"
            title="Site shortcuts and tools"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 group-hover:rotate-90 transition-transform duration-200" />
            <span className="hidden sm:inline">Site Tools</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isToolsOpen ? 'rotate-180' : ''}`} />
          </button>

          {isToolsOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden z-40 animate-in fade-in zoom-in-95 duration-150 p-1.5 space-y-0.5">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-dark-border/60">
                {activeSite ? (activeSite.name || activeSite.siteLabel) : 'Site Shortcuts'}
              </div>

              {/* Live Public Site */}
              {liveSiteUrl ? (
                <a
                  href={liveSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsToolsOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left group/live"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Open Live Site</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover/live:text-emerald-500 transition-colors" />
                </a>
              ) : (
                <div className="px-3 py-2 text-xs text-slate-400 dark:text-slate-600 flex items-center gap-2.5 opacity-50 cursor-not-allowed">
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>Live Site (Not configured)</span>
                </div>
              )}

              {/* Remote WordPress Admin */}
              {wpAdminUrl ? (
                <a
                  href={wpAdminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsToolsOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left group/admin"
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutDashboard className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                    <span>Open WP Admin</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover/admin:text-brand-500 transition-colors" />
                </a>
              ) : (
                <div className="px-3 py-2 text-xs text-slate-400 dark:text-slate-600 flex items-center gap-2.5 opacity-50 cursor-not-allowed">
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>WP Admin (Not configured)</span>
                </div>
              )}

              <div className="my-1 border-t border-slate-100 dark:border-dark-border/60" />

              {/* Theme Sections */}
              <button
                type="button"
                onClick={() => {
                  setIsToolsOpen(false);
                  if (activeSite?.id) {
                    navigate(`/sites/${activeSite.id}/sections`);
                  } else {
                    navigate('/sections');
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
              >
                <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                <span>Theme Sections</span>
              </button>

              {/* Backups & Version History */}
              <button
                type="button"
                onClick={() => {
                  setIsToolsOpen(false);
                  if (activeSite?.id) {
                    navigate(`/sites/${activeSite.id}/backups`);
                  } else {
                    navigate('/backups');
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>Backups & History</span>
              </button>

              {/* Site Settings / Management */}
              <button
                type="button"
                onClick={() => {
                  setIsToolsOpen(false);
                  if (activeSite?.id) {
                    navigate(`/sites/${activeSite.id}`);
                  } else {
                    navigate('/sites');
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Site Settings & Config</span>
              </button>
            </div>
          )}
        </div>
      </div>

    </header>
  );
};
