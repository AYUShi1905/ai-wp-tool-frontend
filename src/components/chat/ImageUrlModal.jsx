import React, { useState, useEffect, useRef } from 'react';
import { Link as LinkIcon, X, Image as ImageIcon, Check, Loader2, AlertCircle, Sparkles } from 'lucide-react';

export const ImageUrlModal = ({ isOpen, onClose, onAttach }) => {
  const [url, setUrl] = useState('');
  const [imageStatus, setImageStatus] = useState('idle'); // 'idle' | 'loading' | 'loaded' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef(null);

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setUrl('');
      setImageStatus('idle');
      setErrorMessage('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  // Handle URL change with auto preview detection
  useEffect(() => {
    const trimmed = url.trim();
    if (!trimmed) {
      setImageStatus('idle');
      setErrorMessage('');
      return;
    }

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:image/')) {
      setImageStatus('error');
      setErrorMessage('URL must start with http:// or https://');
      return;
    }

    setImageStatus('loading');
    setErrorMessage('');

    const img = new Image();
    img.onload = () => {
      setImageStatus('loaded');
      setErrorMessage('');
    };
    img.onerror = () => {
      setImageStatus('error');
      setErrorMessage('Unable to load image. Ensure the link points directly to a valid image file.');
    };
    img.src = trimmed;
  }, [url]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = url.trim();
    if (!trimmed || imageStatus === 'error') return;

    let displayName = 'Web Image';
    try {
      if (trimmed.startsWith('http')) {
        const parsed = new URL(trimmed);
        const pathPart = parsed.pathname.split('/').filter(Boolean).pop();
        displayName = pathPart || parsed.hostname;
      }
    } catch (err) {}

    onAttach({
      url: trimmed,
      name: displayName.length > 30 ? displayName.substring(0, 27) + '...' : displayName
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Dialog container */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden z-10 transform transition-all animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 rounded-xl border border-purple-200 dark:border-purple-500/20">
              <LinkIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Attach Image URL</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Paste screenshot or mockup web link</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* URL Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Image or Screenshot Link
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/mockup-design.png"
                className="w-full text-xs bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all font-mono"
              />
              {url && (
                <button
                  type="button"
                  onClick={() => setUrl('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {errorMessage && (
              <p className="text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 pt-0.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>

          {/* Live Preview Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Live Preview</span>
              {imageStatus === 'loaded' && (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Image verified
                </span>
              )}
            </div>

            <div className="h-48 w-full rounded-xl border border-dashed border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-dark-card/30 flex items-center justify-center overflow-hidden relative">
              {imageStatus === 'idle' && (
                <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500 p-4 text-center">
                  <div className="p-3 bg-slate-100 dark:bg-dark-card rounded-2xl">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-xs">Paste an image link above to preview it here</p>
                  <span className="text-[10px] text-slate-400">Supports PNG, JPG, JPEG, WEBP, GIF, SVG</span>
                </div>
              )}

              {imageStatus === 'loading' && (
                <div className="flex flex-col items-center gap-2 text-purple-600 dark:text-purple-400">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-xs font-medium">Fetching image preview...</span>
                </div>
              )}

              {imageStatus === 'error' && (
                <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500 p-4 text-center">
                  <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-2xl">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">Preview unavailable</p>
                  <span className="text-[10px] text-slate-400 max-w-xs">Make sure the URL is public and ends with an image extension.</span>
                </div>
              )}

              {imageStatus === 'loaded' && (
                <img
                  src={url.trim()}
                  alt="Live Attachment Preview"
                  className="w-full h-full object-contain p-2 rounded-lg transition-all animate-in fade-in zoom-in-95 duration-200"
                />
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-dark-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-dark-card transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!url.trim() || imageStatus === 'error' || imageStatus === 'loading'}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 dark:hover:bg-purple-500 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Attach to Chat</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
