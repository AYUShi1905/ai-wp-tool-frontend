import React from 'react';
import { Menu, Plus, Bot, Settings } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SiteSelectorDropdown } from '../site/SiteSelectorDropdown';

export const ChatHeader = () => {
  const { isSidebarOpen, setIsSidebarOpen, setIsAddSiteModalOpen, navigateTo } = useSite();

  return (
    <header className="h-16 bg-dark-surface border-b border-dark-border px-4 sm:px-6 flex items-center justify-between shrink-0 z-30">
      
      {/* Left Section: Sidebar Toggle & Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-slate-400 hover:text-white hover:bg-dark-card rounded-xl border border-transparent hover:border-dark-border transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div 
          onClick={() => navigateTo('chat')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center shadow-lg shadow-brand-600/30 group-hover:scale-105 transition-transform">
            <Bot className="w-5 h-5" />
          </div>
          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-white tracking-tight group-hover:text-brand-300 transition-colors">AI Multi-Site Tool</span>
              <span className="text-[10px] bg-brand-500/20 text-brand-300 px-1.5 py-0.2 rounded font-semibold uppercase">
                WP Core
              </span>
            </div>
            <span className="text-[10px] text-slate-400">Isolated Site Command Center</span>
          </div>
        </div>
      </div>

      {/* Right Section: Multi-Site Controls & Top-Right "Add Site" Button */}
      <div className="flex items-center gap-3">
        
        {/* Active Site Selector Dropdown */}
        <SiteSelectorDropdown />

        {/* Manage Sites Settings Button */}
        <button
          onClick={() => navigateTo('sites')}
          className="p-2 text-slate-400 hover:text-white hover:bg-dark-card rounded-xl border border-dark-border transition-all"
          title="Manage Sites & Operations Page"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Top-Right "Add Site" Button */}
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden md:inline">Add Site</span>
        </button>
      </div>
    </header>
  );
};




