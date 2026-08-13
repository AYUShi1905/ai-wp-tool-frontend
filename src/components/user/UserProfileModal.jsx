import React from 'react';
import { User, Mail, Building, Phone, ShieldCheck, Calendar, BadgeCheck } from 'lucide-react';
import { Modal } from '../common/Modal';

export const UserProfileModal = ({ isOpen, onClose, user }) => {
  if (!isOpen) return null;

  const displayName = user?.full_name || user?.name || 'User Account';
  const email = user?.email || 'Not specified';
  const company = user?.company_name || 'Individual Account';
  const phone = user?.phone_number || 'Not specified';
  const isActive = user?.is_active !== false;
  const createdAt = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Registered User';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Profile Details"
      icon={User}
    >
      <div className="space-y-6">
        
        {/* Profile Avatar Header Banner */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-4 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-purple-600 text-white flex items-center justify-center text-xl font-bold shadow-lg shadow-brand-600/20 shrink-0">
            {displayName[0]?.toUpperCase() || 'U'}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-base font-bold text-white truncate">{displayName}</h4>
              <BadgeCheck className="w-4 h-4 text-brand-400 shrink-0" />
            </div>
            <p className="text-xs text-slate-400 font-mono truncate mt-0.5">{email}</p>
            
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {isActive ? 'Active Member' : 'Inactive Account'}
              </span>
            </div>
          </div>
        </div>

        {/* Read-Only Details Grid */}
        <div className="space-y-3">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Account Profile Information (Read-Only)
          </h5>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Full Name */}
            <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                <User className="w-3.5 h-3.5 text-brand-400" />
                <span>Full Name</span>
              </div>
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
            </div>

            {/* Email Address */}
            <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                <span>Email Address</span>
              </div>
              <p className="text-xs font-mono font-semibold text-white truncate">{email}</p>
            </div>

            {/* Company / Agency Name */}
            <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                <Building className="w-3.5 h-3.5 text-emerald-400" />
                <span>Company / Agency</span>
              </div>
              <p className="text-xs font-semibold text-white truncate">{company}</p>
            </div>

            {/* Phone Number */}
            <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Phone Number</span>
              </div>
              <p className="text-xs font-mono font-semibold text-white truncate">{phone}</p>
            </div>

            {/* Member Registration Date */}
            <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1 col-span-1 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                <Calendar className="w-3.5 h-3.5 text-brand-400" />
                <span>Registration Date</span>
              </div>
              <p className="text-xs font-semibold text-white truncate">{createdAt}</p>
            </div>

          </div>
        </div>

        {/* Close Button Footer */}
        <div className="flex items-center justify-end pt-3 border-t border-dark-border">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-dark-card hover:bg-slate-800 text-white text-xs font-semibold border border-dark-border transition-all"
          >
            Close
          </button>
        </div>

      </div>
    </Modal>
  );
};
