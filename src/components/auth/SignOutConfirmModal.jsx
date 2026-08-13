import React from 'react';
import { LogOut } from 'lucide-react';
import { Modal } from '../common/Modal';

export const SignOutConfirmModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sign Out"
      icon={LogOut}
    >
      <div className="space-y-6">
        <p className="text-sm font-medium text-slate-200">
          Are you sure you want to sign out?
        </p>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-dark-bg hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-dark-border transition-all"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-lg shadow-red-600/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
