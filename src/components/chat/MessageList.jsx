import React, { useRef, useEffect } from 'react';
import { Globe, Plus, Sparkles, MessageSquare, FileText, Plug } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { MessageItem } from './MessageItem';

export const MessageList = () => {
  const { activeMessages, activeSite, setIsAddSiteModalOpen, sendMessage } = useSite();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  if (!activeSite) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center border border-brand-200 dark:border-brand-500/20 mb-4 shadow-subtle">
          <Globe className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Remote Site Selected</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
          Connect your remote WordPress server via SSH/FTP to start an isolated AI management session.
        </p>
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white font-semibold shadow-md shadow-brand-600/25 transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Remote Site</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      
      {/* Empty State when Chat has no messages yet */}
      {activeMessages.length === 0 ? (
        <div className="max-w-2xl mx-auto my-8 p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border shadow-card text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center mx-auto border border-brand-200 dark:border-brand-500/20 shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Ready to manage {activeSite.name || activeSite.siteLabel}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Ask AI to draft content, manage plugins, inspect themes, or analyze images in strict context isolation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-left">
            <button
              onClick={() => sendMessage("List all recent blog posts and draft statuses on this site")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <FileText className="w-4 h-4 text-brand-600 dark:text-brand-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">List Recent Posts</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Inspect posts & draft statuses</p>
            </button>

            <button
              onClick={() => sendMessage("Check installed WordPress plugins and update statuses")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <Plug className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">Check Plugins</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Review installed plugins</p>
            </button>

            <button
              onClick={() => sendMessage("Show WordPress theme info and ACF configuration")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <MessageSquare className="w-4 h-4 text-purple-600 dark:text-purple-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400">Theme Details</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Target deployment theme</p>
            </button>
          </div>
        </div>
      ) : (
        /* Render Isolated Chat Messages */
        activeMessages.map((msg) => (
          <MessageItem key={msg.id} message={msg} />
        ))
      )}

      <div ref={bottomRef} />
    </div>
  );
};

