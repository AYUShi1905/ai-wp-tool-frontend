import React, { useEffect } from 'react';
import { RotateCcw, X, AlertTriangle, FileCode, Trash2, CheckCircle2, Loader2, ShieldAlert, User } from 'lucide-react';

export const RollbackConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  batch,
  isLoading = false,
  error = ''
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

  if (!isOpen || !batch) return null;

  const files = batch.files || [];
  const modifiedFiles = files.filter(
    (f) => (f.changeType || f.change_type) === 'modified'
  );
  const createdFiles = files.filter(
    (f) => (f.changeType || f.change_type) === 'created'
  );
  const deletedFiles = files.filter(
    (f) => (f.changeType || f.change_type) === 'deleted' || f.tag === 'Deleted'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={() => !isLoading && onClose()}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-red-200 dark:border-dark-border bg-red-50/80 dark:bg-red-500/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl border bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Rollback {batch.title ? `"${batch.title}"` : 'Deployment Version'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                Batch: {batch.jobId}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl transition-colors disabled:opacity-50"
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

          <p className="text-xs text-slate-700 dark:text-slate-300">
            Are you sure you want to revert {batch.title ? <strong className="text-slate-900 dark:text-white">"{batch.title}"</strong> : 'this deployment batch'}? This will restore files to their pre-deployment state on the remote WordPress server.
          </p>

          {/* Initiator Attribution Info */}
          {(batch.userName || batch.userEmail) && (
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-600 dark:text-slate-300">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Initiated by:{' '}
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {batch.userName || 'System Setup'}
                </strong>
                {batch.userEmail && (
                  <span className="text-slate-400 dark:text-slate-400 ml-1 font-mono text-[11px]">
                    ({batch.userEmail})
                  </span>
                )}
              </span>
            </div>
          )}

          {/* Operational Impact Summary Card */}
          <div className="bg-slate-50 dark:bg-dark-card/60 border border-slate-200 dark:border-dark-border rounded-xl p-4 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rollback Actions & Impact
            </h4>

            <div className="space-y-2 text-xs">
              {modifiedFiles.length > 0 && (
                <div className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Revert {modifiedFiles.length} modified {modifiedFiles.length === 1 ? 'file' : 'files'}
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Git-style reverse deltas stored in the database will be applied directly, safely reverting changes without affecting subsequent turns.
                    </p>
                  </div>
                </div>
              )}

              {createdFiles.length > 0 && (
                <div className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <Trash2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Remove {createdFiles.length} newly generated {createdFiles.length === 1 ? 'file' : 'files'}
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Template parts and styles generated in this batch will be safely removed.
                    </p>
                  </div>
                </div>
              )}

              {deletedFiles.length > 0 && (
                <div className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Restore {deletedFiles.length} deleted {deletedFiles.length === 1 ? 'file' : 'files'}
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Pre-deletion file contents from this backup snapshot will be reinstated on the remote WordPress server.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* File list preview */}
          {files.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Target Files ({files.length})
              </span>
              <div className="max-h-36 overflow-y-auto space-y-1 p-2 bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl">
                {files.map((file, idx) => {
                  const isDeleted = (file.changeType || file.change_type) === 'deleted' || file.tag === 'Deleted';
                  const isCreated = !isDeleted && ((file.changeType || file.change_type) === 'created');
                  const path = file.relativePath || file.relative_path || file.remotePath || 'file';
                  const linesAdded = file.linesAdded ?? file.lines_added ?? 0;
                  const linesRemoved = file.linesRemoved ?? file.lines_removed ?? 0;

                  return (
                    <div key={idx} className="flex items-center justify-between text-[11px] font-mono py-0.5 px-1.5 rounded hover:bg-slate-50 dark:hover:bg-dark-card/40">
                      <div className="flex items-center gap-1.5 truncate mr-2 min-w-0">
                        <span className={`truncate ${isDeleted ? 'text-rose-600 dark:text-rose-400 line-through opacity-80' : 'text-slate-700 dark:text-slate-300'}`}>
                          {path}
                        </span>
                        {(linesAdded > 0 || linesRemoved > 0) && (
                          <span className="font-mono text-[9px] font-bold text-slate-400 shrink-0">
                            {linesAdded > 0 && <span className="text-emerald-600 dark:text-emerald-400">+{linesAdded} </span>}
                            {linesRemoved > 0 && <span className="text-red-600 dark:text-red-400">-{linesRemoved}</span>}
                          </span>
                        )}
                      </div>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded shrink-0 ${
                        isDeleted
                          ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40'
                          : isCreated 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                      }`}>
                        {isDeleted ? 'Restore' : isCreated ? 'Delete' : 'Revert'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Rolling back...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm & Rollback</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
