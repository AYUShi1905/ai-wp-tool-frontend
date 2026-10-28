import React, { useState, useEffect } from 'react';
import { 
  X, 
  Trash2, 
  AlertTriangle, 
  ShieldCheck, 
  Loader2, 
  FileCode, 
  Layers, 
  CheckCircle2,
  Database,
  Info
} from 'lucide-react';

export const DeleteSectionModal = ({
  isOpen,
  section,
  onClose,
  onConfirm,
  isLoading = false,
  error = ''
}) => {
  const [createBackup, setCreateBackup] = useState(true);

  // Close on Escape key & lock body scroll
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

  if (!isOpen || !section) return null;

  const sectionName = section.name || section.slug;
  const existingFiles = Object.values(section.files || {}).filter((f) => f && f.exists);

  const handleDelete = () => {
    if (isLoading) return;
    onConfirm(section.slug, createBackup);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
      onClick={() => !isLoading && onClose()}
    >
      {/* Dark Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity" />

      {/* Modal Dialog Card */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden transform transition-all animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-red-200 dark:border-dark-border bg-red-50/80 dark:bg-red-500/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Delete Section '{sectionName}'?
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                slug: <span className="text-red-600 dark:text-red-400">{section.slug}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-xs text-red-700 dark:text-red-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            This will permanently remove the <strong className="text-slate-900 dark:text-white">'{sectionName}'</strong> modular section from your remote WordPress theme:
          </p>

          {/* List of Files to be Deleted */}
          <div className="bg-slate-50 dark:bg-dark-card/60 border border-slate-200 dark:border-dark-border rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
              <span>Theme Files to be Deleted</span>
              <span className="font-mono">({existingFiles.length} files)</span>
            </div>

            <ul className="space-y-1.5 font-mono text-[11px]">
              {existingFiles.length === 0 ? (
                <li className="text-slate-400 italic">No associated files detected</li>
              ) : (
                existingFiles.map((file, idx) => (
                  <li 
                    key={file.relative_path || idx} 
                    className="flex items-center justify-between gap-2 text-rose-700 dark:text-rose-400 py-0.5 px-1.5 rounded bg-rose-50/50 dark:bg-rose-950/20"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-red-500 font-bold">&bull;</span>
                      <span className="truncate">{file.relative_path}</span>
                    </div>
                    <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-semibold bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40 shrink-0">
                      {file.file_type || 'file'}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* WordPress Database & Layout Unlink Info Note */}
          <div className="p-3 bg-slate-50 dark:bg-dark-card/40 border border-slate-200 dark:border-dark-border/80 rounded-xl space-y-1 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold text-[11px]">
              <Database className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span>Automatic WordPress Cleanup</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              The section layout will be automatically unlinked from <code className="text-slate-700 dark:text-slate-300 bg-slate-200/60 dark:bg-dark-card px-1 py-0.2 rounded font-mono text-[10px]">group_page_builder.json</code>, and WordPress will purge orphaned ACF field groups from its MySQL database.
            </p>
          </div>

          {/* Pre-deletion Safety Backup Checkbox Card */}
          <div className="p-3.5 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-200 dark:border-amber-500/25 flex items-start gap-3">
            <input
              id="backup-checkbox"
              type="checkbox"
              checked={createBackup}
              disabled={isLoading}
              onChange={(e) => setCreateBackup(e.target.checked)}
              className="mt-0.5 rounded text-brand-600 focus:ring-brand-500 h-4 w-4 border-slate-300 dark:border-dark-border cursor-pointer"
            />
            <label htmlFor="backup-checkbox" className="text-xs text-amber-900 dark:text-amber-200 cursor-pointer select-none">
              <span className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Create pre-deletion safety backup</span>
              </span>
              <span className="block text-[11px] text-amber-800/90 dark:text-amber-300/80 mt-0.5 leading-relaxed">
                Snapshots a full backup job before deletion. Enables 1-click restoration via the Backups & Rollback panel if you ever want this section restored.
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer shadow-xs"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 dark:hover:bg-red-500 shadow-xs transition-all disabled:opacity-50 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Deleting Section Files...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete Section</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default DeleteSectionModal;
