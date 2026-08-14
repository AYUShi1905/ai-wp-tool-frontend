import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Mail, Building, Phone, Calendar, BadgeCheck, 
  Lock, Save, Loader2, Eye, EyeOff, Edit3, ArrowLeft, Sun, Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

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
  }, [user]);

  const email = user?.email || 'Not specified';
  const isActive = user?.is_active !== false;
  const createdAt = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Registered User';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password && password.trim()) {
      if (password.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setError('New password must contain at least 1 uppercase letter (A-Z).');
        return;
      }
      if (!/[0-9]/.test(password)) {
        setError('New password must contain at least 1 number (0-9).');
        return;
      }
      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        setError('New password must contain at least 1 special character (e.g. !, @, #, $).');
        return;
      }
    }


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
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-y-auto transition-colors duration-150">
      {/* Top Page Banner Header */}
      <div className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface flex items-center justify-between shrink-0 z-10 shadow-subtle">
        <div className="flex items-center gap-3">
          {/* Back to Chat Button */}
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white border border-slate-200 dark:border-dark-border text-xs font-semibold transition-all group shadow-xs"
            title="Return to AI Chat"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Chat</span>
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-dark-border mx-1 hidden sm:block" />

          <div className="p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl border border-brand-200 dark:border-brand-500/20 shadow-xs hidden sm:flex">
            <User className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
              {isEditing ? "Edit Account Profile" : "Account & Security Center"}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block leading-tight">
              Manage personal details, organization info, and security credentials
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card rounded-xl border border-slate-200 dark:border-dark-border transition-all"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600 hover:-rotate-12 transition-transform" />
            )}
          </button>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 dark:hover:bg-brand-600 text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shrink-0 shadow-xs"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Profile Content Area */}
      <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
        
        {/* Profile Avatar Header Banner Card */}
        <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-card">
          <div className="flex items-center gap-5 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-brand-600/20 shrink-0">
              {fullName[0]?.toUpperCase() || email[0]?.toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">{fullName || 'User Account'}</h3>
                <BadgeCheck className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">{email}</p>
              
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isActive ? 'Active Account' : 'Inactive Account'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* MODE 1: READ-ONLY VIEW (DEFAULT) */}
        {!isEditing ? (
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Account Specification Details
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                  <User className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>Full Name</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{fullName || 'Not specified'}</p>
              </div>

              {/* Email Address */}
              <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Work Email Address</span>
                </div>
                <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{email}</p>
              </div>

              {/* Company / Agency */}
              <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                  <Building className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Company / Agency</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{companyName || 'Individual Account'}</p>
              </div>

              {/* Phone Number */}
              <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Phone Number</span>
                </div>
                <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{phoneNumber || 'Not specified'}</p>
              </div>

              {/* Member Registration Date */}
              <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 col-span-1 sm:col-span-2 shadow-xs">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                  <span>Registration Date</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{createdAt}</p>
              </div>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-slate-200 dark:border-dark-border">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile Details</span>
              </button>
            </div>
          </div>
        ) : (
          /* MODE 2: EDIT FORM */
          <form onSubmit={handleSubmit} className="space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Edit Personal & Security Information
            </h4>

            <div className="bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-card">
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Sarah Connor"
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none shadow-xs"
                  />
                </div>
              </div>

              {/* Email Address (Read Only) */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address <span className="text-slate-400 dark:text-slate-500">(Read-Only)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-slate-100 dark:bg-dark-bg/60 border border-slate-200 dark:border-dark-border/60 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono outline-none cursor-not-allowed shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Company Name */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Company / Agency
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Building className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Resistance Inc"
                      className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none shadow-xs"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+9876543210"
                      className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Change Password <span className="text-slate-400 dark:text-slate-500">(Leave blank to keep existing)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••••••"
                    className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-dark-border">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Cancel & Return to Profile</span>
              </button>

              <div className="flex items-center gap-3">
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
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Profile...</span>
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
    </div>
  );
};
