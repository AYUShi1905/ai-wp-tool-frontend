import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Mail, Building, Phone, Calendar, BadgeCheck, 
  Lock, Save, Loader2, Eye, EyeOff, Edit3, ArrowLeft, Sun, Moon, CheckCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { ProfileEditConfirmModal } from '../components/auth/ProfileEditConfirmModal';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { activeChatId } = useSite();
  const { isDark, toggleTheme } = useTheme();

  const handleBackToChat = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(activeChatId ? `/chat/${activeChatId}` : '/chat', { replace: true });
    }
  };

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Human Approval Modal State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [pendingProfileData, setPendingProfileData] = useState(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || user.name || '');
      setCompanyName(user.company_name || '');
      setPhoneNumber(user.phone_number || '');
      setPassword('');
      setConfirmPassword('');
      setError('');
      setFormErrors({});
      setIsEditing(false);
    }
  }, [user]);

  const email = user?.email || 'Not specified';
  const isActive = user?.is_active !== false;
  const createdAt = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Registered User';

  const validateForm = () => {
    const errors = {};

    // Full name validation
    if (!fullName || !fullName.trim()) {
      errors.fullName = 'Full name is required.';
    } else if (fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }

    // Phone number validation (if provided)
    if (phoneNumber && phoneNumber.trim()) {
      const phoneClean = phoneNumber.trim();
      const phoneRegex = /^[\d\s+()\-]{7,20}$/;
      if (!phoneRegex.test(phoneClean)) {
        errors.phoneNumber = 'Enter a valid phone number (7-20 digits, +, -, ( )).';
      }
    }

    // Password validation (if provided)
    if (password && password.trim()) {
      if (password.length < 6) {
        errors.password = 'New password must be at least 6 characters long.';
      } else if (!/[A-Z]/.test(password)) {
        errors.password = 'New password must contain at least 1 uppercase letter (A-Z).';
      } else if (!/[0-9]/.test(password)) {
        errors.password = 'New password must contain at least 1 number (0-9).';
      } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.password = 'New password must contain at least 1 special character (e.g. !, @, #, $).';
      }

      if (!confirmPassword || !confirmPassword.trim()) {
        errors.confirmPassword = 'Confirm your new password.';
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    } else if (confirmPassword && confirmPassword.trim()) {
      errors.password = 'Please enter a new password first.';
    }

    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Step 1: Form Validation
    const validationErrors = validateForm();
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0];
      setError(`Validation error: ${firstError}`);
      return;
    }

    // Step 2: Open Human Approval Modal
    const payload = {
      full_name: fullName.trim(),
      company_name: companyName.trim() || null,
      phone_number: phoneNumber.trim() || null,
      password: password && password.trim() ? password : undefined
    };

    setPendingProfileData(payload);
    setIsConfirmModalOpen(true);
  };

  const handleApproveSave = async () => {
    if (!pendingProfileData) return;
    setIsSubmitting(true);
    setError('');

    try {
      await updateProfile(pendingProfileData);
      setSuccessMsg('Account profile approved and updated successfully!');
      setIsConfirmModalOpen(false);
      setIsEditing(false);
      setPassword('');
      setConfirmPassword('');
      setFormErrors({});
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
            onClick={handleBackToChat}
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
              onClick={() => {
                setIsEditing(true);
                setError('');
                setSuccessMsg('');
              }}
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

        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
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
                onClick={() => {
                  setIsEditing(true);
                  setError('');
                  setSuccessMsg('');
                }}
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
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formErrors.fullName) setFormErrors(prev => ({ ...prev, fullName: null }));
                    }}
                    placeholder="Sarah Connor"
                    className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                      formErrors.fullName ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                    } rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none shadow-xs`}
                  />
                </div>
                {formErrors.fullName && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.fullName}</p>
                )}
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
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (formErrors.phoneNumber) setFormErrors(prev => ({ ...prev, phoneNumber: null }));
                      }}
                      placeholder="+1 (555) 123-4567"
                      className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                        formErrors.phoneNumber ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                      } rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                    />
                  </div>
                  {formErrors.phoneNumber && (
                    <p className="text-[11px] text-red-500 mt-1">{formErrors.phoneNumber}</p>
                  )}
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
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formErrors.password) setFormErrors(prev => ({ ...prev, password: null }));
                      if (formErrors.confirmPassword && confirmPassword && e.target.value === confirmPassword) {
                        setFormErrors(prev => ({ ...prev, confirmPassword: null }));
                      }
                    }}
                    placeholder="••••••••••••••••"
                    className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                      formErrors.password ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                    } rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.password}</p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Confirm New Password {password ? <span className="text-red-500">*</span> : <span className="text-slate-400 dark:text-slate-500">(Required if changing password)</span>}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (formErrors.confirmPassword) setFormErrors(prev => ({ ...prev, confirmPassword: null }));
                    }}
                    placeholder="••••••••••••••••"
                    disabled={!password}
                    className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                      formErrors.confirmPassword ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                    } rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs disabled:opacity-50 disabled:cursor-not-allowed`}
                  />
                  <button
                    type="button"
                    disabled={!password}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors disabled:opacity-30"
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.confirmPassword && (
                  <p className="text-[11px] text-red-500 mt-1">{formErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-dark-border">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setFormErrors({});
                  setError('');
                  setPassword('');
                  setConfirmPassword('');
                }}
                className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Cancel & Return to Profile</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormErrors({});
                    setError('');
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </form>
        )}

      </div>

      {/* Human Approval Confirmation Modal */}
      <ProfileEditConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleApproveSave}
        currentUser={user}
        pendingData={pendingProfileData}
        isLoading={isSubmitting}
      />
    </div>
  );
};
