import React, { useRef, useEffect } from 'react';
import { 
  Globe, 
  Plus, 
  Sparkles, 
  LayoutTemplate, 
  Layers, 
  CreditCard, 
  MessageSquareHeart, 
  Bot, 
  RefreshCw,
  Clock
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { MessageItem } from './MessageItem';

export const MessageList = () => {
  const { 
    activeMessages, 
    activeSite, 
    setIsAddSiteModalOpen, 
    sendMessage,
    isGenerating,
    rateLimitCountdown
  } = useSite();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isGenerating]);

  if (!activeSite) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center border border-brand-200 dark:border-brand-500/20 mb-4 shadow-subtle">
          <Globe className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Remote Site Selected</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
          Connect your remote WordPress server via SSH/FTP to start generating modular page builder sections.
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

  // Find the index of the last assistant message
  const lastAssistantIndex = activeMessages.map(m => m.sender).lastIndexOf('assistant');

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      
      {/* Rate Limit Alert Banner if active */}
      {rateLimitCountdown !== null && rateLimitCountdown > 0 && (
        <div className="max-w-4xl mx-auto p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-800 dark:text-amber-200 text-xs shadow-2xs">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-pulse shrink-0" />
          <div className="flex-1">
            <span className="font-bold">Groq AI Rate Limit Active:</span> Ready to submit new prompts in <strong className="font-mono text-amber-950 dark:text-white px-1.5 py-0.5 rounded bg-amber-200/60 dark:bg-amber-500/20">{rateLimitCountdown}s</strong>.
          </div>
        </div>
      )}

      {/* Empty State when Chat has no messages yet */}
      {activeMessages.length === 0 ? (
        <div className="max-w-2xl mx-auto my-8 p-6 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border shadow-card text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center mx-auto border border-brand-200 dark:border-brand-500/20 shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              AI Page Builder for {activeSite.name || activeSite.siteLabel}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Upload a design screenshot or choose a prompt to automatically generate ACF JSON, dynamic PHP template, and scoped CSS styles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-left">
            <button
              onClick={() => sendMessage("Create a modern SaaS Hero section with CTA buttons, review stars, and trusted logos")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <LayoutTemplate className="w-4 h-4 text-brand-600 dark:text-brand-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">SaaS Hero Section</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Hero banner with CTA & badges</p>
            </button>

            <button
              onClick={() => sendMessage("Build a 3-tier Pricing Table section with monthly/annual toggle and feature checklist")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">Pricing Matrix</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Tier cards & repeater features</p>
            </button>

            <button
              onClick={() => sendMessage("Generate a Testimonials Carousel section with customer avatar, company name, and star rating")}
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800/80 border border-slate-200 dark:border-dark-border transition-all group"
            >
              <MessageSquareHeart className="w-4 h-4 text-purple-600 dark:text-purple-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400">Testimonials</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Review cards with repeater</p>
            </button>
          </div>
        </div>
      ) : (
        /* Render Chat Messages */
        activeMessages.map((msg, index) => (
          <MessageItem 
            key={msg.id || index} 
            message={msg} 
            isLatestAssistant={index === lastAssistantIndex}
          />
        ))
      )}

      {/* Generating AI Processing Indicator */}
      {isGenerating && (
        <div className="flex gap-3.5 max-w-4xl mx-auto flex-row group animate-fade-in">
          <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-xs bg-white dark:bg-dark-card border border-brand-500/30 text-brand-600 dark:text-brand-400 ring-2 ring-brand-500/20">
            <Bot className="w-5 h-5 animate-pulse text-brand-600 dark:text-brand-400" />
          </div>

          <div className="flex flex-col w-full max-w-[85%] sm:max-w-[78%] items-start">
            <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">WordPress AI Agent</span>
              <span>•</span>
              <span className="text-brand-600 dark:text-brand-400 font-medium">Extracting Blueprint & Code...</span>
            </div>

            <div className="rounded-2xl p-4 shadow-card text-sm bg-white dark:bg-dark-surface border border-brand-500/30 text-slate-800 dark:text-slate-100 rounded-tl-xs space-y-3">
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-spin shrink-0" />
                <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  Extracting UI blueprint and generating ACF JSON, PHP template, and scoped CSS...
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-dark-card rounded-full overflow-hidden">
                <div className="h-full bg-brand-600 rounded-full animate-pulse w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
