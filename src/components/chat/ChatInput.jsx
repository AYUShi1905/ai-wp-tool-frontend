import React, { useState, useRef } from 'react';
import { Plus, Send, Image as ImageIcon, Sparkles, Lock, RefreshCw } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { ImageAttachmentPreview } from './ImageAttachmentPreview';

export const ChatInput = () => {
  const { sendMessage, activeSite, reconnectSite } = useSite();
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const fileInputRef = useRef(null);

  const isDisconnected = activeSite?.connection_status === 'disconnected';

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

    const newAttachments = files.map(file => ({
      id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      file: file,
      previewUrl: URL.createObjectURL(file)
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
    // Reset file input value so user can re-upload same file if desired
    e.target.value = '';
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (isDisconnected) return;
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
    <div className="relative px-4 pb-4 bg-dark-bg">
      {isDisconnected ? (
        /* Read-Only State Banner */
        <div className="max-w-4xl mx-auto bg-dark-surface border border-amber-500/30 rounded-2xl shadow-xl overflow-hidden p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-2">
                  <span>Site is Disconnected</span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Read-Only Mode
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Past conversation and generated code are preserved. Reconnect to resume AI modifications.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReconnect}
              disabled={isReconnecting}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/25 transition-all shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
              <span>{isReconnecting ? 'Reconnecting...' : 'Reconnect Site'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Standard Interactive Input Container */
        <div className="max-w-4xl mx-auto bg-dark-surface border border-dark-border rounded-2xl shadow-xl overflow-hidden focus-within:border-brand-500/60 focus-within:ring-1 focus-within:ring-brand-500/50 transition-all">
          
          {/* Render Image Attachment Thumbnail Previews */}
          <ImageAttachmentPreview
            attachments={attachments}
            onRemove={removeAttachment}
          />

          {/* Hidden File Input for Image Attachments */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            multiple
            className="hidden"
          />

          {/* Main Input Controls Row */}
          <div className="flex items-center gap-2 px-3 py-2 bg-dark-surface">
            
            {/* '+' Plus Icon Button for Image Attachment Support */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach images (+)"
              className="p-2 text-slate-400 hover:text-white bg-dark-card hover:bg-brand-600/20 hover:border-brand-500/30 border border-dark-border rounded-xl transition-all group shrink-0"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200 text-brand-400" />
            </button>

            {/* Text Area */}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                activeSite 
                  ? `Ask AI to manage post drafts, images, or updates on ${activeSite.siteLabel || activeSite.name}...`
                  : "Select or add a site to start chatting..."
              }
              disabled={!activeSite}
              rows={1}
              className="flex-1 bg-transparent border-none text-sm text-white placeholder-slate-500 focus:outline-none resize-none py-2 px-1 max-h-32 min-h-[40px]"
            />

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={(!text.trim() && attachments.length === 0) || !activeSite}
              className="p-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow-lg shadow-brand-600/25 transition-all disabled:opacity-40 disabled:hover:bg-brand-600 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Footer Hint */}
          <div className="flex items-center justify-between px-4 py-1.5 bg-dark-card/40 border-t border-dark-border/40 text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-brand-400" />
              <span>Targeting isolated site: <strong className="text-slate-300">{activeSite?.siteLabel || activeSite?.name || 'None'}</strong></span>
            </div>
            <span>Press Enter to send, Shift + Enter for new line</span>
          </div>
        </div>
      )}
    </div>
  );
};
