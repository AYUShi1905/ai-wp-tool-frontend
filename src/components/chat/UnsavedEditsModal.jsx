import React, { useEffect } from 'react';
import { AlertTriangle, FileCode, RotateCcw, ArrowRight } from 'lucide-react';
import { Modal } from '../common/Modal';

export const UnsavedEditsModal = ({
  isOpen,
  onClose,
  onConfirm,
  actionType = 'revision', // 'revision' | 'switch_chat'
  modifiedFileNames = [],
  chatTitle = '',
  isLoading = false
}) => {
  if (!isOpen) return null;

  const isRevision = actionType === 'revision';

  return (
    <Modal
      isOpen={isOpen}
      onClose={!isLoading ? onClose : undefined}
      title={isRevision ? "Overwrite Staged Edits?" : "Un-deployed Code Edits"}
      icon={AlertTriangle}
      maxWidth="max-w-md"
      closeOnOutsideClick={!isLoading}
      closeOnEsc={!isLoading}
    >
      <div className="space-y-4">
        {isRevision ? (
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              You made manual modifications to the staged code in this section.
            </p>
            <p className="text-amber-700 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-500/10 p-2.5 rounded-xl border border-amber-200 dark:border-amber-500/20">
              ⚠️ Requesting an AI revision will generate fresh files and <span className="underline">overwrite your custom code edits</span>.
            </p>
          </div>
        ) : (
          <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              You have un-deployed manual code edits in <strong className="text-slate-900 dark:text-white">"{chatTitle || 'this conversation'}"</strong>.
            </p>
            <p className="text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 p-2.5 rounded-xl border border-amber-200 dark:border-amber-500/20">
              These modifications have not been deployed to your WordPress theme yet. Switching conversations may cause un-deployed edits to be lost if your session reloads.
            </p>
          </div>
        )}

        {/* Modified files list */}
        {modifiedFileNames.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
              Modified Staged {modifiedFileNames.length === 1 ? 'File' : 'Files'} ({modifiedFileNames.length}):
            </span>
            <div className="max-h-28 overflow-y-auto space-y-1 bg-slate-50 dark:bg-dark-card/60 p-2 rounded-xl border border-slate-200 dark:border-dark-border">
              {modifiedFileNames.map((fileName, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-mono text-slate-800 dark:text-slate-200">
                  <FileCode className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                  <span className="truncate">{fileName}</span>
                  <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-mono font-semibold bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 ml-auto shrink-0">
                    Edited
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-dark-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-bg dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold border border-slate-200 dark:border-dark-border transition-all cursor-pointer disabled:opacity-50"
          >
            {isRevision ? 'Keep My Edits' : 'Stay on This Chat'}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50 ${
              isRevision
                ? 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600'
                : 'bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500'
            }`}
          >
            {isRevision ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Discard Edits & Revise</span>
              </>
            ) : (
              <>
                <span>Switch Anyway</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
