import React from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';

export const DeleteChatConfirmModal = ({ isOpen, onClose, onConfirm, chatTitle, isLoading = false }) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={!isLoading ? onClose : undefined}
      title="Delete Conversation"
      icon={Trash2}
      maxWidth="max-w-sm"
      closeOnOutsideClick={!isLoading}
      closeOnEsc={!isLoading}
    >
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-white">"{chatTitle || 'this conversation'}"</span>? This action cannot be undone.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-dark-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-bg dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold border border-slate-200 dark:border-dark-border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
