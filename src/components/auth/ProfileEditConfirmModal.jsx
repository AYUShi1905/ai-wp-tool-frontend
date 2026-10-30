import React from 'react';
import { User, ShieldCheck, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';

export const ProfileEditConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentUser,
  pendingData,
  isLoading = false
}) => {
  if (!isOpen || !pendingData) return null;

  const email = currentUser?.email || 'User Email';

  return (
    <Modal
      isOpen={isOpen}
      onClose={!isLoading ? onClose : undefined}
      title="Confirm Profile Updates"
      subtitle="Human Approval Required Before Saving"
      icon={User}
      maxWidth="max-w-md"
      closeOnOutsideClick={!isLoading}
      closeOnEsc={!isLoading}
      bodyClassName="p-0 flex-1 overflow-y-auto"
    >
      <div className="p-6 space-y-4">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Please review the following account updates:
        </p>

        <div className="bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-xl p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Full Name</span>
            <span className="font-semibold text-slate-900 dark:text-white">{pendingData.full_name || 'Not specified'}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Account Email</span>
            <span className="font-mono text-slate-600 dark:text-slate-400">{email}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Company / Organization</span>
            <span className="text-slate-800 dark:text-slate-200">{pendingData.company_name || 'None'}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Phone Number</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{pendingData.phone_number || 'None'}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-dark-border">
            <span className="text-[10px] uppercase font-bold text-slate-400">Security Password</span>
            <span className="font-semibold text-xs">
              {pendingData.password ? (
                <span className="text-emerald-600 dark:text-emerald-400">🔑 Changing to New Password</span>
              ) : (
                <span className="text-slate-500">🔒 Keep Existing Password</span>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 bg-brand-50/50 dark:bg-brand-500/5 rounded-xl border border-brand-200/60 dark:border-brand-500/20 text-[11px] text-slate-600 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
          <span>Approving will update your profile in the authentication system and refresh your active login token.</span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50 flex items-center justify-end gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className="flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
        >
          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{isLoading ? 'Updating...' : 'Approve & Save Profile'}</span>
        </button>
      </div>
    </Modal>
  );
};

export default ProfileEditConfirmModal;
