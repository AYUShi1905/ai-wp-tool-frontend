import React from 'react';
import { Globe, Plus, Shield, Server, ChevronRight, X, Folder, Terminal } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const SidebarLayout = () => {
  const { sites, activeSite, selectSite, isSidebarOpen, setIsSidebarOpen, setIsAddSiteModalOpen } = useSite();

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
              <Server className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Connected Servers
            </span>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1 text-slate-400 hover:text-white rounded-lg lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add Site Primary Action (2-Step Discovery Wizard) */}
        <div className="p-3">
          <button
            onClick={() => setIsAddSiteModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-lg shadow-brand-600/20 transition-all group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
            <span>Add Remote Site (2-Step)</span>
          </button>
        </div>

        {/* Saved Sites List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Active WordPress Sites ({sites.length})
          </div>

          {sites.map((site) => {
            const isSelected = activeSite?.id === site.id;
            const displayName = site.name || site.siteLabel;
            return (
              <button
                key={site.id}
                onClick={() => selectSite(site.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all group ${
                  isSelected
                    ? 'bg-brand-600/15 border border-brand-500/30 text-white shadow-sm'
                    : 'hover:bg-dark-card text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-1.5 rounded-lg shrink-0 ${site.color || 'bg-slate-800 text-slate-300'}`}>
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                      {displayName}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">
                      {site.wp_root_path || site.username}
                    </p>
                  </div>
                </div>

                <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${isSelected ? 'text-brand-400 translate-x-0.5' : 'text-slate-600 opacity-0 group-hover:opacity-100'}`} />
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-dark-border bg-dark-card/30 space-y-2">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-dark-card border border-dark-border text-xs text-slate-300">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex flex-col">
              <span className="font-semibold text-[11px] text-white">Isolation Mode</span>
              <span className="text-[10px] text-slate-400">Strict per-site context active</span>
            </div>
          </div>
        </div>

      </aside>
    </>
  );
};
