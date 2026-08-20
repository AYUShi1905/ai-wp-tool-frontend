import React, { useState } from 'react';
import { AlertTriangle, Check, X, Palette, Loader2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const ThemeMismatchModal = ({ isOpen, onClose, site }) => {
  const { updateTargetTheme, showToast } = useSite();
  const [isUpdating, setIsUpdating] = useState(false);
  const [dontAskAgain, setDontAskAgain] = useState(false);

  if (!isOpen || !site || !site.active_theme || !site.target_theme || site.target_theme === site.active_theme) {
    return null;
  }

  const handleDismiss = () => {
    onClose({ dontAskAgain });
  };

  const handleSwitchToActiveTheme = async () => {
    setIsUpdating(true);
    try {
      await updateTargetTheme(site.id, site.active_theme);
      if (showToast) {
        showToast(`Target theme switched to live active theme: "${site.active_theme}"`, 'success');
      }
      onClose({ dontAskAgain: false });
    } catch (err) {
      if (showToast) {
        showToast(err.message || 'Failed to switch target theme', 'error');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop (Non-dismissible on outside click) */}
      <div className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/80 backdrop-blur-xs transition-opacity" />

      {/* Dialog container */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden z-10 transform transition-all animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-dark-border bg-amber-50/70 dark:bg-amber-500/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Theme Mismatch Warning</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Target theme is not active on server</p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            Generated code won't be visible to live website visitors until <code className="font-mono font-bold text-amber-700 dark:text-amber-400">'{site.target_theme}'</code> is activated on your WordPress server.
          </p>

          {/* Theme Comparison Box */}
          <div className="p-3 bg-slate-50 dark:bg-dark-card/60 border border-slate-200 dark:border-dark-border rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Your Target Theme:</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">{site.target_theme}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Active Theme on Server:</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {site.active_theme}
              </span>
            </div>
          </div>

          {/* Clean Checkbox */}
          <label className="flex items-center gap-2 pt-0.5 cursor-pointer select-none text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={dontAskAgain}
              onChange={(e) => setDontAskAgain(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 dark:border-dark-border text-brand-600 focus:ring-brand-500 accent-brand-600 cursor-pointer shrink-0"
            />
            <span className="leading-tight">Don't ask me again for this configuration</span>
          </label>

          {/* Action Buttons Footer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-dark-border">
            <button
              type="button"
              onClick={handleDismiss}
              className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-dark-card transition-colors text-center cursor-pointer order-2 sm:order-1"
            >
              Keep '{site.target_theme}'
            </button>

            <button
              type="button"
              onClick={handleSwitchToActiveTheme}
              disabled={isUpdating}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer order-1 sm:order-2"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Switching...</span>
                </>
              ) : (
                <>
                  <Palette className="w-4 h-4" />
                  <span>Switch to '{site.active_theme}'</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
