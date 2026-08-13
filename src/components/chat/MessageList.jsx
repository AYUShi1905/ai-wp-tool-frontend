import React, { useRef, useEffect } from 'react';
import { Globe, Plus, ShieldCheck, Terminal, Folder, CheckCircle } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { MessageItem } from './MessageItem';

export const MessageList = () => {
  const { activeMessages, activeSite, setIsAddSiteModalOpen } = useSite();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  if (!activeSite) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-400 flex items-center justify-center border border-brand-500/20 mb-4 animate-bounce">
          <Globe className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Remote Site Selected</h3>
        <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
          Connect your remote WordPress server via SSH/FTP to start an isolated AI management session.
        </p>
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Remote Site</span>
        </button>
      </div>
    );
  }

  const siteDisplayName = activeSite.name || activeSite.siteLabel;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      
      {/* Site Context Banner inside Feed */}
      <div className="max-w-4xl mx-auto bg-dark-surface/80 border border-dark-border rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-white">{siteDisplayName}</h4>
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-medium border border-emerald-500/20">
                SSH Connected
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
              <Folder className="w-3.5 h-3.5 text-slate-500" />
              <span>{activeSite.wp_root_path || activeSite.hostUrl}</span>
            </div>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dark-card border border-dark-border text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>WP-CLI: <strong className={activeSite.wp_cli_available !== false ? 'text-emerald-400' : 'text-slate-500'}>Active</strong></span>
          </div>

          {activeSite.acf_active && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-dark-card border border-dark-border text-slate-300">
              <CheckCircle className="w-3.5 h-3.5 text-purple-400" />
              <span>ACF: <strong className="text-purple-400">Active</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Render Isolated Chat Messages */}
      {activeMessages.map((msg) => (
        <MessageItem key={msg.id} message={msg} />
      ))}

      <div ref={bottomRef} />
    </div>
  );
};
