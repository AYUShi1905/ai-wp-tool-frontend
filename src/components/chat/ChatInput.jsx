import React, { useState, useRef } from 'react';
import { Plus, Send, Image as ImageIcon, Sparkles, Lock, RefreshCw, Clock } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { ImageAttachmentPreview } from './ImageAttachmentPreview';

export const ChatInput = () => {
  const { 
    sendMessage, 
    activeSite, 
    reconnectSite, 
    isGenerating, 
    isDeploying, 
    isRevising,
    rateLimitCountdown 
  } = useSite();
  
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const fileInputRef = useRef(null);

  const isDisconnected = activeSite?.connection_status === 'disconnected';
  const isBusy = isGenerating || isDeploying || isRevising;
  const isRateLimited = rateLimitCountdown !== null && rateLimitCountdown > 0;

  const handleReconnect = async () => {
    if (!activeSite) return;
    setIsReconnecting(true);
    try {
      await reconnectSite(activeSite.id);
    } finally {
      setIsReconnecting(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newAttachments = files.map((file) => ({
      id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      file: file,
      previewUrl: URL.createObjectURL(file)
    }));

    setAttachments((prev) => [...prev, ...newAttachments]);
    e.target.value = '';
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (isDisconnected || isBusy || isRateLimited) return;
    if (!text.trim() && attachments.length === 0) return;

    sendMessage(text, attachments);
    setText('');
    setAttachments([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative px-4 pb-4 bg-slate-50 dark:bg-dark-bg transition-colors duration-150">
      {isDisconnected ? (
        /* Read-Only State Banner */
        <div className="max-w-4xl mx-auto bg-white dark:bg-dark-surface border border-amber-300 dark:border-amber-500/30 rounded-2xl shadow-card overflow-hidden p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 border border-amber-200 dark:border-amber-500/25 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>Site is Disconnected</span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                    Read-Only Mode
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Past conversation and generated section files are preserved. Reconnect to resume AI code generation.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReconnect}
              disabled={isReconnecting}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
              <span>{isReconnecting ? 'Reconnecting...' : 'Reconnect Site'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Standard Interactive Input Container */
        <div className="max-w-4xl mx-auto bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-card overflow-hidden focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/30 transition-all">
          
          {/* Render Image Attachment Thumbnail Previews */}
          <ImageAttachmentPreview
            attachments={attachments}
            onRemove={removeAttachment}
          />

          {/* Hidden File Input for Image Mockup Attachments */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
          />

          {/* Main Input Controls Row */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-surface">
            
            {/* '+' Plus Icon Button for Image Mockup Attachment */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy || isRateLimited}
              title="Attach screenshot mockup (+)"
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-brand-600/20 hover:border-slate-300 dark:hover:border-brand-500/30 border border-slate-200 dark:border-dark-border rounded-xl transition-all group shrink-0 disabled:opacity-40"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200 text-brand-600 dark:text-brand-400" />
            </button>

            {/* Text Area */}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                !activeSite 
                  ? "Select or connect a WordPress site to start..." 
                  : isRateLimited 
                  ? `Rate limit active, waiting ${rateLimitCountdown}s...`
                  : isBusy
                  ? "AI Agent is generating code bundle..."
                  : `Describe WordPress section or attach screenshot for ${activeSite.name || 'this site'}...`
              }
              disabled={!activeSite || isBusy || isRateLimited}
              rows={1}
              className="flex-1 bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none py-2 px-1 max-h-32 min-h-[40px] disabled:opacity-60"
            />

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={(!text.trim() && attachments.length === 0) || !activeSite || isBusy || isRateLimited}
              className="p-2.5 bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white rounded-xl shadow-xs transition-all disabled:opacity-40 disabled:hover:bg-brand-600 shrink-0 cursor-pointer"
            >
              {isBusy ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : isRateLimited ? (
                <Clock className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Footer Status Hint */}
          <div className="flex items-center justify-between px-4 py-1.5 bg-slate-50 dark:bg-dark-card/40 border-t border-slate-200 dark:border-dark-border/40 text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-brand-600 dark:text-brand-400" />
              <span>Targeting site: <strong className="text-slate-700 dark:text-slate-300">{activeSite?.name || activeSite?.siteLabel || 'None'}</strong></span>
            </div>
            <span className="hidden sm:inline">Press Enter to send, Shift + Enter for new line</span>
          </div>
        </div>
      )}
    </div>
  );
};
