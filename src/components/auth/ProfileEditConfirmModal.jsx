import React, { useEffect } from 'react';
import { X, User, ShieldCheck, Loader2, Key, Phone, Building, Mail } from 'lucide-react';

export const ProfileEditConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentUser,
  pendingData,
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

  if (!isOpen || !pendingData) return null;

  const email = currentUser?.email || 'User Email';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={() => !isLoading && onClose()}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-200 dark:border-dark-border bg-brand-50/80 dark:bg-brand-500/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Confirm Profile Updates
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Human Approval Required Before Saving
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

      </div>
    </div>
  );
};
