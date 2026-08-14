import React, { useState, useEffect } from 'react';
import { User, Mail, Building, Phone, Calendar, BadgeCheck, Lock, Save, Loader2, Eye, EyeOff, Edit3, ArrowLeft } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';

export const UserProfileModal = ({ isOpen, onClose, user }) => {
  const { updateProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || user.name || '');
      setCompanyName(user.company_name || '');
      setPhoneNumber(user.phone_number || '');
      setPassword('');
      setError('');
      setIsEditing(false);
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const email = user?.email || 'Not specified';
  const isActive = user?.is_active !== false;
  const createdAt = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Registered User';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await updateProfile({
        full_name: fullName,
        company_name: companyName,
        phone_number: phoneNumber,
        password: password ? password : undefined
      });
      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update profile details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setIsEditing(false);
        onClose();
      }}
      title={isEditing ? "Edit Profile Details" : "User Profile Details"}
      icon={User}
    >
      <div className="space-y-5">
        
        {/* Profile Header Card */}
        <div className="bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-lg font-bold shadow-md shadow-brand-600/20 shrink-0">
              {fullName[0]?.toUpperCase() || email[0]?.toUpperCase() || 'U'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{fullName || 'User Profile'}</h4>
                <BadgeCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">{email}</p>
              
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isActive ? 'Active Account' : 'Inactive Account'}
                </span>
              </div>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 dark:hover:bg-brand-600 text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        {/* MODE 1: READ-ONLY VIEW (DEFAULT) */}
        {!isEditing ? (
          <div className="space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Account Profile Information
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Full Name */}
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                  <User className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>Full Name</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{fullName || 'Not specified'}</p>
              </div>

              {/* Email Address */}
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Email Address</span>
                </div>
                <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{email}</p>
              </div>

              {/* Company / Agency */}
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                  <Building className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Company / Agency</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{companyName || 'Individual Account'}</p>
              </div>

              {/* Phone Number */}
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Phone Number</span>
                </div>
                <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{phoneNumber || 'Not specified'}</p>
              </div>

              {/* Member Registration Date */}
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 col-span-1 sm:col-span-2 shadow-xs">
                <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>Registration Date</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{createdAt}</p>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-200 dark:border-dark-border">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 text-slate-700 dark:text-white text-xs font-semibold border border-slate-200 dark:border-dark-border transition-all shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* MODE 2: EDIT FORM */
          <form onSubmit={handleSubmit} className="space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Edit Account Information
            </h5>

            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sarah Connor"
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white outline-none shadow-xs"
                />
              </div>
            </div>

            {/* Email Address (Read Only) */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Email Address <span className="text-slate-400 dark:text-slate-500">(Read-Only)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-slate-100 dark:bg-dark-bg/60 border border-slate-200 dark:border-dark-border/60 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-500 dark:text-slate-400 font-mono outline-none cursor-not-allowed shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Company Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Company / Agency
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Resistance Inc"
                    className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white outline-none shadow-xs"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+9876543210"
                    className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs"
                  />
                </div>
              </div>
            </div>

            {/* New Password (Optional) */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Change Password <span className="text-slate-400 dark:text-slate-500">(Leave blank to keep existing)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Edit Mode Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-dark-border">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Profile</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

      </div>
    </Modal>
  );
};


