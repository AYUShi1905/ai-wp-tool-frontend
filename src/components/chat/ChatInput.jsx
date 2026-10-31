import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Plus, Send, Lock, RefreshCw, Clock, Link as LinkIcon, Upload, Image as ImageIcon, Square, Pause } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useRateLimit } from '../../utils/useRateLimit';
import { ImageAttachmentPreview } from './ImageAttachmentPreview';
import { ImageUrlModal } from './ImageUrlModal';
import {
  extractImageFromDataTransfer,
  validateImageFile,
  createAttachmentFromFile,
  revokeAttachmentPreview
} from '../../utils/imageAttachmentHelper';

export const ChatInput = () => {
  const { 
    sendMessage, 
    pauseGeneration,
    activeSite, 
    activeChatId, 
    activeThreadState,
    reconnectSite, 
    isGenerating, 
    isDeploying, 
    isRevising, 
    isResolvingCollision,
    showToast,
    updateChatDraft,
    getChatDraft,
    clearChatDraft
  } = useSite();
  const rateLimitCountdown = useRateLimit();
  
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef(null);
  const attachMenuRef = useRef(null);
  const textareaRef = useRef(null);
  const containerRef = useRef(null);

  // Sync draft state from SiteContext when activeChatId changes or component mounts
  useEffect(() => {
    if (activeChatId) {
      const currentDraft = getChatDraft(activeChatId);
      setText(currentDraft?.text || '');
      setAttachments(currentDraft?.attachments || []);
    } else {
      setText('');
      setAttachments([]);
    }
  }, [activeChatId, getChatDraft]);

  // Auto-focus input when active chat changes or component mounts
  useEffect(() => {
    if (activeSite && activeSite.connection_status !== 'disconnected') {
      const focusTextarea = () => {
        if (textareaRef.current) {
          textareaRef.current.focus({ preventScroll: true });
        }
      };

      const animFrame = requestAnimationFrame(focusTextarea);
      const timer = setTimeout(focusTextarea, 80);

      return () => {
        cancelAnimationFrame(animFrame);
        clearTimeout(timer);
      };
    }
  }, [activeChatId, activeSite?.id, activeSite?.connection_status]);

  // Close attach menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setIsAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDisconnected = activeSite?.connection_status === 'disconnected';
  const isCollisionPending = activeThreadState?.status === 'collision_detected';
  const isBusy = isGenerating || isDeploying || isRevising || isResolvingCollision;
  const isRateLimited = rateLimitCountdown !== null && rateLimitCountdown > 0;
  const hasAttachment = attachments.length > 0;
  const isAttachDisabled = isBusy || isRateLimited || hasAttachment || isCollisionPending;

  const handleReconnect = async () => {
    if (!activeSite) return;
    setIsReconnecting(true);
    try {
      await reconnectSite(activeSite.id);
    } finally {
      setIsReconnecting(false);
    }
  };

  const attachImageFile = useCallback((file, source = 'file') => {
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      if (showToast) showToast(validation.error || 'Invalid image file.', 'error');
      return;
    }

    // Clean up previous blob URLs to prevent memory leak
    attachments.forEach(revokeAttachmentPreview);

    const newAttachment = createAttachmentFromFile(file, source);
    const updatedAttachments = [newAttachment];
    setAttachments(updatedAttachments);

    if (activeChatId) {
      updateChatDraft(activeChatId, { text, attachments: updatedAttachments });
    }
    
    if (attachments.length > 0 && showToast) {
      showToast('Replaced image with new attachment', 'info');
    }
    setIsAttachMenuOpen(false);
    textareaRef.current?.focus();
  }, [activeChatId, text, attachments, updateChatDraft, showToast]);

  // Window & Input paste event listener for clipboard image attachment
  useEffect(() => {
    const handlePaste = (e) => {
      if (isDisconnected || isBusy || isRateLimited || !activeSite) return;

      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      const imageFile = extractImageFromDataTransfer(clipboardData);
      if (imageFile) {
        e.preventDefault();
        attachImageFile(imageFile, 'clipboard');
        if (showToast) {
          showToast('Image attached from clipboard!', 'success');
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isDisconnected, isBusy, isRateLimited, activeSite, attachImageFile, showToast]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    attachImageFile(file, 'upload');
    e.target.value = '';
  };

  const handleAttachUrl = ({ url, name }) => {
    // Clean up previous blob URLs
    attachments.forEach(revokeAttachmentPreview);

    const newAttachment = {
      id: `att_url_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: 'url',
      name: name || 'Web Image',
      size: 'Web URL',
      url: url,
      previewUrl: url
    };

    const updatedAttachments = [newAttachment];
    setAttachments(updatedAttachments);
    if (activeChatId) {
      updateChatDraft(activeChatId, { text, attachments: updatedAttachments });
    }
  };

  const removeAttachment = (indexToRemove) => {
    const target = attachments[indexToRemove];
    if (target) {
      revokeAttachmentPreview(target);
    }
    const updated = attachments.filter((_, idx) => idx !== indexToRemove);
    setAttachments(updated);
    if (activeChatId) {
      updateChatDraft(activeChatId, { text, attachments: updated });
    }
  };

  const handleTextChange = (e) => {
    const newText = e.target.value;
    setText(newText);
    if (activeChatId) {
      updateChatDraft(activeChatId, { text: newText, attachments });
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDisconnected || isBusy || isRateLimited || !activeSite) return;
    setIsDraggingOver(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDisconnected || isBusy || isRateLimited || !activeSite) return;
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget)) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    if (isDisconnected || isBusy || isRateLimited || !activeSite) return;

    const file = extractImageFromDataTransfer(e.dataTransfer);
    const hasDroppedItems = (e.dataTransfer.files && e.dataTransfer.files.length > 0) ||
                            (e.dataTransfer.items && Array.from(e.dataTransfer.items).some(item => item.kind === 'file'));

    if (file) {
      attachImageFile(file, 'drop');
      if (showToast) {
        showToast('Image attached via drag & drop!', 'success');
      }
    } else if (hasDroppedItems) {
      if (showToast) {
        showToast('Unsupported file type. Please drop a valid image file (PNG, JPG, WEBP, GIF).', 'error');
      }
    }
  };

  // Auto-grow textarea up to 10 lines (~224px)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(Math.max(el.scrollHeight, 40), 224);
    el.style.height = `${nextHeight}px`;
  }, [text]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (isDisconnected || isBusy || isRateLimited) return;
    if (isCollisionPending) {
      if (showToast) showToast('Please select "Create as New Section" or "Overwrite" above before sending a new prompt.', 'warning');
      return;
    }
    if (!text.trim() && attachments.length === 0) return;

    const currentChatId = activeChatId;
    sendMessage(text, attachments);
    if (currentChatId) {
      clearChatDraft(currentChatId);
    }
    setText('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = '40px';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && isGenerating) {
      e.preventDefault();
      pauseGeneration();
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent?.isComposing) return;
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative px-4 pb-4 bg-[#F7F5F0] dark:bg-dark-bg transition-colors duration-150">
      {/* Seamless transition gradient between message stream and fixed bottom input */}
      <div className="pointer-events-none absolute -top-5 inset-x-0 h-5 bg-gradient-to-t from-[#F7F5F0] dark:from-dark-bg to-transparent" />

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
        <div 
          ref={containerRef}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`max-w-4xl mx-auto bg-white dark:bg-dark-surface border rounded-2xl shadow-card relative focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/30 transition-all ${
            isDraggingOver 
              ? 'border-dashed border-brand-500 ring-2 ring-brand-500/30' 
              : 'border-slate-200 dark:border-dark-border'
          }`}
        >
          {/* Drag & Drop Visual Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-50 bg-brand-500/10 dark:bg-brand-500/20 backdrop-blur-xs rounded-2xl flex items-center justify-center pointer-events-none animate-in fade-in duration-150 border-2 border-dashed border-brand-500">
              <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-xs bg-white dark:bg-dark-surface px-4 py-2.5 rounded-xl shadow-md border border-brand-200 dark:border-brand-500/30">
                <Upload className="w-4 h-4 animate-bounce" />
                <span>Drop image here to attach</span>
              </div>
            </div>
          )}
          
          {/* Render Image Attachment Thumbnail Previews */}
          <div className="rounded-t-2xl overflow-hidden">
            <ImageAttachmentPreview
              attachments={attachments}
              onRemove={removeAttachment}
            />
          </div>

          {/* Hidden File Input for Image Mockup Attachments (Strictly single file) */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
          />

          {/* Main Input Controls Row */}
          <div className="flex items-end gap-2 px-3 py-2 bg-white dark:bg-dark-surface rounded-2xl">
            
            {/* '+' Plus Button with Options Dropdown */}
            <div className="relative mb-0.5" ref={attachMenuRef}>
              <button
                type="button"
                onClick={() => {
                  if (hasAttachment) return;
                  setIsAttachMenuOpen((prev) => !prev);
                }}
                disabled={isAttachDisabled}
                title={
                  hasAttachment
                    ? "Only 1 image allowed per message. Remove the current image to attach a different one."
                    : "Attach image (Upload from device or from URL)"
                }
                className={`p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-brand-600/20 hover:border-slate-300 dark:hover:border-brand-500/30 border border-slate-200 dark:border-dark-border rounded-xl transition-all group shrink-0 ${
                  hasAttachment ? 'opacity-40 cursor-not-allowed hover:bg-slate-100 hover:text-slate-500 hover:border-slate-200' : ''
                } ${
                  isAttachMenuOpen ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10 text-brand-600' : ''
                }`}
              >
                <Plus className={`w-5 h-5 transition-transform duration-200 text-brand-600 dark:text-brand-400 ${
                  isAttachMenuOpen ? 'rotate-45' : hasAttachment ? 'opacity-40' : 'group-hover:rotate-90'
                }`} />
              </button>

              {/* Attachment Dropdown Menu */}
              {isAttachMenuOpen && (
                <div className="absolute bottom-full left-0 mb-2.5 w-72 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated z-50 animate-in fade-in slide-in-from-bottom-2 duration-150 p-2 space-y-1">
                  <div className="px-2 py-1 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                    Attach Image
                  </div>

                  {/* Option 1: Local File Upload */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsAttachMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-dark-card transition-colors group cursor-pointer"
                  >
                    <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 group-hover:bg-brand-100 dark:group-hover:bg-brand-500/20 transition-colors shrink-0">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                        Upload Local File
                      </span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        PNG, JPG, WEBP, GIF from your computer
                      </span>
                    </div>
                  </button>

                  {/* Option 2: Image URL Upload */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsAttachMenuOpen(false);
                      setIsUrlModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-dark-card transition-colors group cursor-pointer"
                  >
                    <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20 transition-colors shrink-0">
                      <LinkIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400">
                        Add Image URL
                      </span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        Paste public screenshot or design URL
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Centered Image URL Modal */}
            <ImageUrlModal
              isOpen={isUrlModalOpen}
              onClose={() => setIsUrlModalOpen(false)}
              onAttach={handleAttachUrl}
            />

            {/* Text Area */}
            <textarea
              ref={textareaRef}
              autoFocus
              value={text}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              placeholder={
                !activeSite 
                  ? "Select or connect a WordPress site to start..." 
                  : isRateLimited 
                  ? `Rate limit active, waiting ${rateLimitCountdown}s...`
                  : isResolvingCollision
                  ? "Resuming generation & invoking Code LLM..."
                  : isCollisionPending
                  ? "Please resolve the naming collision above to continue..."
                  : isBusy
                  ? "AI Agent is generating code bundle..."
                  : `Describe WordPress section or attach screenshot for ${activeSite.name || 'this site'}... (Paste image with Ctrl+V)`
              }
              disabled={!activeSite || isBusy || isRateLimited || isCollisionPending}
              rows={1}
              className="flex-1 bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none py-2 px-1 min-h-[40px] max-h-[224px] overflow-y-auto leading-relaxed disabled:opacity-60"
            />

            {/* Action / Send / Pause Button */}
            {isGenerating ? (
              <button
                type="button"
                onClick={pauseGeneration}
                title="Stop / Pause AI generation (Esc)"
                className="w-8 h-8 mb-0.5 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition-all flex items-center justify-center shrink-0 cursor-pointer animate-in fade-in zoom-in-95 duration-150 group"
              >
                <Square className="w-3 h-3 fill-current group-hover:scale-90 transition-transform" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                disabled={(!text.trim() && attachments.length === 0) || !activeSite || isBusy || isRateLimited || isCollisionPending}
                title={isRateLimited ? `Waiting ${rateLimitCountdown}s...` : isCollisionPending ? 'Resolve collision above to proceed' : isBusy ? 'Processing...' : 'Send message (Enter)'}
                className="p-2.5 mb-0.5 bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white rounded-xl shadow-xs transition-all disabled:opacity-40 disabled:hover:bg-brand-600 shrink-0 cursor-pointer"
              >
                {isBusy ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : isRateLimited ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
