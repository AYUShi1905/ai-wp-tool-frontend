import React, { useRef, useEffect, useState, useCallback } from 'react';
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
  Loader2, 
  Clock,
  ArrowDown
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useRateLimit } from '../../utils/useRateLimit';
import { MessageItem } from './MessageItem';

export const MessageList = () => {
  const { 
    activeMessages, 
    activeSite, 
    setIsAddSiteModalOpen, 
    sendMessage,
    isGenerating,
    isLoadingThreadHistory
  } = useSite();
  const rateLimitCountdown = useRateLimit();
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior });
    setShowScrollBottom(false);
    isNearBottomRef.current = true;
  }, []);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceToBottom < 100;
    isNearBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom && el.scrollHeight > el.clientHeight + 200);
  }, []);

  useEffect(() => {
    const lastMsg = activeMessages[activeMessages.length - 1];
    // Always scroll down if the user just sent a message or if user was already near bottom
    if (lastMsg?.sender === 'user' || isNearBottomRef.current) {
      scrollToBottom('smooth');
    }
  }, [activeMessages, isGenerating, scrollToBottom]);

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
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 relative"
    >
      
      {/* Rate Limit Alert Banner if active */}
      {rateLimitCountdown !== null && rateLimitCountdown > 0 && (
        <div className="max-w-4xl mx-auto p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-800 dark:text-amber-200 text-xs shadow-2xs">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-pulse shrink-0" />
          <div className="flex-1">
            <span className="font-bold">Groq AI Rate Limit Active:</span> Ready to submit new prompts in <strong className="font-mono text-amber-950 dark:text-white px-1.5 py-0.5 rounded bg-amber-200/60 dark:bg-amber-500/20">{rateLimitCountdown}s</strong>.
          </div>
        </div>
      )}

      {/* Loading Shimmer Skeleton when Switching Threads */}
      {isLoadingThreadHistory && activeMessages.length === 0 ? (
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse py-4">
          {/* Skeleton Turn 1 (User) */}
          <div className="flex gap-3.5 flex-row-reverse max-w-4xl mx-auto items-end">
            <div className="w-9 h-9 rounded-2xl bg-brand-500/20 dark:bg-brand-500/30 shrink-0" />
            <div className="flex flex-col items-end w-full max-w-[55%] space-y-1.5">
              <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-12 w-full bg-brand-600/30 dark:bg-brand-600/40 rounded-2xl rounded-tr-xs" />
            </div>
          </div>

          {/* Skeleton Turn 2 (Assistant) */}
          <div className="flex gap-3.5 flex-row max-w-4xl mx-auto items-start">
            <div className="w-9 h-9 rounded-2xl bg-slate-200 dark:bg-dark-card border border-slate-200 dark:border-dark-border shrink-0" />
            <div className="flex flex-col items-start w-full max-w-[80%] space-y-2">
              <div className="h-3 w-28 bg-slate-200 dark:bg-dark-card rounded" />
              <div className="w-full bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl rounded-tl-xs p-4 space-y-2.5 shadow-card">
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-11/12" />
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
                <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                <div className="h-28 bg-slate-100 dark:bg-slate-900/80 rounded-xl border border-slate-200/60 dark:border-slate-800 mt-3" />
              </div>
            </div>
          </div>
        </div>
      ) : activeMessages.length === 0 ? (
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
            </div>

            <div className="rounded-2xl px-4 py-2.5 shadow-card text-xs bg-white dark:bg-dark-surface border border-brand-500/30 text-slate-700 dark:text-slate-300 rounded-tl-xs flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-spin shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200">Thinking...</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll to Bottom Button */}
      {showScrollBottom && (
        <div className="sticky bottom-1 flex justify-center pointer-events-none z-20">
          <button
            type="button"
            onClick={() => scrollToBottom('smooth')}
            className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-dark-surface/95 text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 border border-slate-200 dark:border-dark-border shadow-elevated text-xs font-semibold backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer animate-in fade-in slide-in-from-bottom-2 duration-150"
            title="Scroll to latest messages"
          >
            <ArrowDown className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <span>Scroll to latest</span>
          </button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
