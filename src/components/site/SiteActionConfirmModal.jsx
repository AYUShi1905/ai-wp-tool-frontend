import React, { useEffect } from 'react';
import { X, Unlink, Trash2, Globe, Server, ShieldAlert, CheckCircle, Info, Loader2, Edit3, Key, Folder, Palette, HardDrive } from 'lucide-react';

export const SiteActionConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  actionType = 'disconnect', // 'disconnect' | 'delete' | 'edit'
  site,
  pendingData = null,
  isLoading = false
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoading) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, isLoading]);

  if (!isOpen || !site) return null;

  const isDisconnect = actionType === 'disconnect';
  const isDelete = actionType === 'delete';
  const isEdit = actionType === 'edit';
  const siteName = site.name || site.siteLabel || site.host || 'Remote WordPress Site';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={() => !isLoading && onClose()}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-3.5 border-b shrink-0 ${
          isDisconnect 
            ? 'bg-amber-50/80 dark:bg-amber-500/10 border-amber-200 dark:border-dark-border' 
            : isDelete
            ? 'bg-red-50/80 dark:bg-red-500/10 border-red-200 dark:border-dark-border'
            : 'bg-brand-50/80 dark:bg-brand-500/10 border-brand-200 dark:border-dark-border'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              isDisconnect 
                ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30' 
                : isDelete
                ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30'
                : 'bg-brand-100 text-brand-700 border-brand-200 dark:bg-brand-500/20 dark:text-brand-300 dark:border-brand-500/30'
            }`}>
              {isDisconnect && <Unlink className="w-4 h-4" />}
              {isDelete && <Trash2 className="w-4 h-4" />}
              {isEdit && <Edit3 className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                {isDisconnect && 'Disconnect Site'}
                {isDelete && 'Permanently Remove Site'}
                {isEdit && 'Confirm Site Update'}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Human Approval Required Before Saving
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-3.5 overflow-y-auto">
          {/* Site Quick Preview Card */}
          <div className="p-3.5 bg-slate-50 dark:bg-dark-card/70 border border-slate-200 dark:border-dark-border rounded-xl flex items-center gap-3">
            <div className="p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-lg shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{siteName}</p>
              <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {site.host ? `${site.host}:${site.port || 22}` : (site.wp_root_path || 'Remote Server')}
              </p>
            </div>
          </div>

          {/* EDIT ACTION BODY */}
          {isEdit && pendingData && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Please review and approve the updated configuration details:
              </p>

              <div className="bg-slate-50 dark:bg-dark-card/40 border border-slate-200 dark:border-dark-border/80 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Site Name</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {pendingData.name || siteName}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Host & Port</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {pendingData.host}:{pendingData.port || 22}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">SSH / FTP Username</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {pendingData.username}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Password</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300 block">
                      {pendingData.password ? '🔑 Updated (New Password)' : '🔒 Kept Existing Password'}
                    </span>
                  </div>

                  <div className="col-span-2">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">WordPress Root Path</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {pendingData.wp_root_path}
                    </span>
                  </div>

                  {pendingData.target_theme && (
                    <div className="col-span-2">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Target Theme</span>
                      <span className="font-mono font-semibold text-purple-600 dark:text-purple-400 truncate block">
                        {pendingData.target_theme}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400 bg-brand-50/50 dark:bg-brand-500/5 p-3 rounded-xl border border-brand-200/60 dark:border-brand-500/20">
                <li className="flex items-start gap-2">
                  <span className="text-brand-600 dark:text-brand-400 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Server Connection</strong>: Future SSH/FTP tools and WP-CLI commands will target this host and path.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Live WordPress Safe</strong>: This action only modifies the tool's connection configuration.</span>
                </li>
              </ul>
            </div>
          )}

          {/* DISCONNECT ACTION BODY */}
          {isDisconnect && (
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-slate-200">
                Are you sure you want to disconnect this site from your dashboard?
              </p>
              <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-dark-card/40 p-3 rounded-xl border border-slate-200 dark:border-dark-border/60">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">User-Scoped Removal</strong>: Removes this site from your personal workspace dashboard.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Zero Teammate Impact</strong>: Other developers in your agency connected to this site remain completely unaffected.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-600 dark:text-brand-400 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Data & History Preserved</strong>: Site configurations, remote server files, and theme backups stay safe on the WordPress server.</span>
                </li>
              </ul>
            </div>
          )}

          {/* DELETE ACTION BODY */}
          {isDelete && (
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-slate-200">
                Are you sure you want to permanently delete this site connection?
              </p>
              <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-dark-card/40 p-3 rounded-xl border border-slate-200 dark:border-dark-border/60">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Purges connection data</strong>: Host configuration, credentials, and settings will be permanently erased from this app.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Removes chat history</strong>: All conversation sessions tied to this site will be deleted.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                  <span><strong className="text-slate-800 dark:text-slate-200">Live server is safe</strong>: Your actual WordPress files, database, and live website are completely untouched.</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-white shadow-xs transition-all disabled:opacity-50 cursor-pointer ${
              isDisconnect
                ? 'bg-amber-600 hover:bg-amber-700'
                : isDelete
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-brand-600 hover:bg-brand-700'
            }`}
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>
              {isDisconnect && (isLoading ? 'Disconnecting...' : 'Disconnect Site')}
              {isDelete && (isLoading ? 'Removing...' : 'Permanently Remove')}
              {isEdit && (isLoading ? 'Saving Changes...' : 'Approve & Save Changes')}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
};
