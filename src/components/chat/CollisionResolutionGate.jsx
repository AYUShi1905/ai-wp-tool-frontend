import React, { useState } from 'react';
import { 
  AlertTriangle, 
  FileCode, 
  PlusCircle, 
  RefreshCw, 
  Loader2, 
  ShieldAlert, 
  ChevronDown, 
  ChevronUp,
  ArrowRight,
  Folder
} from 'lucide-react';

export const CollisionResolutionGate = ({
  collisionInfo = {},
  onResolve,
  isResolving = false
}) => {
  const [showExistingFiles, setShowExistingFiles] = useState(false);
  const [isConfirmingOverwrite, setIsConfirmingOverwrite] = useState(false);

  const originalSlug = collisionInfo?.original_slug || collisionInfo?.slug || 'section';
  const suggestedSlug = collisionInfo?.suggested_new_slug || `${originalSlug}-new`;
  const existingFiles = Array.isArray(collisionInfo?.existing_files) ? collisionInfo.existing_files : [];
  const message = collisionInfo?.message;

  const handleCreateNew = () => {
    if (isResolving) return;
    onResolve('create_new');
  };

  const handleConfirmOverwrite = () => {
    if (isResolving) return;
    onResolve('overwrite');
    setIsConfirmingOverwrite(false);
  };

  return (
    <div className="my-3 rounded-2xl bg-white dark:bg-dark-surface border-2 border-amber-500/40 dark:border-amber-500/50 shadow-card p-4 sm:p-5 space-y-4">
      {/* Banner Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Theme Naming Collision Detected
              </h4>
              <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                Action Required
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              A section with the slug <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-dark-card font-mono text-[11px] text-amber-600 dark:text-amber-400 font-bold">{originalSlug}</code> already exists in your target theme. Graph execution halted before generating code to protect existing files.
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="text-xs text-slate-600 dark:text-slate-300 bg-amber-50/60 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 rounded-xl p-3">
          {message}
        </div>
      )}

      {/* Conflicting Files Accordion */}
      {existingFiles.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50/60 dark:bg-dark-card/40 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowExistingFiles((prev) => !prev)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-dark-card/80 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Folder className="w-3.5 h-3.5 text-amber-500" />
              <span>Existing Remote Files ({existingFiles.length})</span>
            </div>
            {showExistingFiles ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {showExistingFiles && (
            <div className="px-3.5 pb-3 pt-1 space-y-1.5 border-t border-slate-200 dark:border-dark-border">
              {existingFiles.map((file, idx) => (
                <div
                  key={`${file}-${idx}`}
                  className="flex items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-white dark:bg-dark-surface px-2.5 py-1.5 rounded-lg border border-slate-200/60 dark:border-dark-border truncate"
                >
                  <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{file}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Decision Actions */}
      <div className="pt-1">
        {isResolving ? (
          <div className="flex items-center justify-center gap-2.5 py-3 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 rounded-xl">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Resuming generation & invoking Code LLM...</span>
          </div>
        ) : isConfirmingOverwrite ? (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="text-xs text-red-800 dark:text-red-300">
                <span className="font-bold">Are you sure?</span> Overwriting will replace remote files matching slug <code className="font-mono font-bold">{originalSlug}</code> on the live server.
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsConfirmingOverwrite(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-surface transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmOverwrite}
                className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Confirm Overwrite</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Resolution 1: Create New with suggested slug (Recommended) */}
            <button
              type="button"
              onClick={handleCreateNew}
              className="p-3.5 rounded-xl border border-brand-500/30 bg-brand-50/40 hover:bg-brand-50 dark:bg-brand-500/10 dark:hover:bg-brand-500/15 text-left transition-all group flex flex-col justify-between gap-2 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-brand-700 dark:text-brand-300">
                    <PlusCircle className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    <span>Create as New Section</span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded bg-brand-200/60 dark:bg-brand-500/20 text-brand-800 dark:text-brand-200">
                    Safe
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                  Use suggested slug <code className="font-mono text-brand-600 dark:text-brand-400 font-bold">{suggestedSlug}</code>. Keeps existing files untouched.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform pt-1">
                <span>Select & Resume</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Resolution 2: Overwrite existing slug */}
            <button
              type="button"
              onClick={() => setIsConfirmingOverwrite(true)}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50/50 hover:bg-slate-100/70 dark:bg-dark-card/40 dark:hover:bg-dark-card/80 text-left transition-all group flex flex-col justify-between gap-2 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <RefreshCw className="w-4 h-4 text-amber-500" />
                    <span>Overwrite Existing Section</span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Replaces
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                  Overwrite existing files using original slug <code className="font-mono font-bold text-slate-700 dark:text-slate-200">{originalSlug}</code> on the server.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform pt-1">
                <span>Configure Overwrite</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
