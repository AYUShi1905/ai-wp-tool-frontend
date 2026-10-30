import React, { useState } from 'react';
import { User, Mail, Lock, Building, Phone, ArrowRight, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SignUpForm = ({ onToggleMode }) => {
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ fullName: '', email: '', password: '', confirmPassword: '', phoneNumber: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = { fullName: '', email: '', password: '', confirmPassword: '', phoneNumber: '' };
    let isValid = true;

    if (!fullName.trim()) {
      errors.fullName = 'Full name is required.';
      isValid = false;
    } else if (fullName.trim().length < 2) {
      errors.fullName = 'Name must be at least 2 characters long.';
      isValid = false;
    }

    if (!email.trim()) {
      errors.email = 'Work email address is required.';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address (e.g. sarah@agency.com).';
      isValid = false;
    }

    if (!password) {
      errors.password = 'Password is required.';
      isValid = false;
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      errors.password = 'Password must contain at least 1 uppercase letter (A-Z).';
      isValid = false;
    } else if (!/[0-9]/.test(password)) {
      errors.password = 'Password must contain at least 1 number (0-9).';
      isValid = false;
    } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.password = 'Password must contain at least 1 special character (e.g. !, @, #, $).';
      isValid = false;
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password.';
      isValid = false;
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
      isValid = false;
    }

    if (phoneNumber.trim() && !/^[+]*[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/.test(phoneNumber.trim())) {
      errors.phoneNumber = 'Please enter a valid phone number (digits, +, -).';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleNameChange = (e) => {
    setFullName(e.target.value);
    if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: '' }));
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
    if (fieldErrors.confirmPassword && confirmPassword && e.target.value === confirmPassword) {
      setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
    }
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
  };

  const handlePhoneChange = (e) => {
    setPhoneNumber(e.target.value);
    if (fieldErrors.phoneNumber) setFieldErrors(prev => ({ ...prev, phoneNumber: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signup(fullName, email, password, companyName, phoneNumber);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your inputs or backend server connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Create Account</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Register your profile with the backend API
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs p-3 rounded-xl text-left leading-relaxed flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form method="post" action="#" onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {/* Full Name */}
        <div>
          <label htmlFor="signup-name" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Full Name <span className="text-brand-600 dark:text-brand-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={handleNameChange}
              placeholder="Sarah Connor"
              className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                fieldErrors.fullName ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
              } rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs`}
            />
          </div>
          {fieldErrors.fullName && (
            <p className="text-[11px] text-red-500 dark:text-red-400 mt-1 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>{fieldErrors.fullName}</span>
            </p>
          )}
        </div>

        {/* Work Email */}
        <div>
          <label htmlFor="signup-email" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Work Email <span className="text-brand-600 dark:text-brand-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={handleEmailChange}
              placeholder="sarah@agency.com"
              className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                fieldErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
              } rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs`}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-[11px] text-red-500 dark:text-red-400 mt-1 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>{fieldErrors.email}</span>
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="signup-password" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Password <span className="text-brand-600 dark:text-brand-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="e.g. Secret123!"
              className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                fieldErrors.password ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
              } rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs`}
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
          {fieldErrors.password && (
            <p className="text-[11px] text-red-500 dark:text-red-400 mt-1 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>{fieldErrors.password}</span>
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="signup-confirm-password" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Confirm Password <span className="text-brand-600 dark:text-brand-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              placeholder="e.g. Secret123!"
              className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                fieldErrors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
              } rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              title={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="text-[11px] text-red-500 dark:text-red-400 mt-1 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>{fieldErrors.confirmPassword}</span>
            </p>
          )}
        </div>

        {/* Optional Company & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Company <span className="text-slate-400 dark:text-slate-500">(Opt)</span>
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Agency Inc"
              className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Phone <span className="text-slate-400 dark:text-slate-500">(Opt)</span>
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={handlePhoneChange}
              placeholder="+1234567890"
              className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                fieldErrors.phoneNumber ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
              } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs`}
            />
          </div>
        </div>
        {fieldErrors.phoneNumber && (
          <p className="text-[11px] text-red-500 dark:text-red-400 mt-0.5 font-medium flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            <span>{fieldErrors.phoneNumber}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white font-semibold text-xs shadow-xs transition-all group disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="text-center pt-2 border-t border-slate-200 dark:border-dark-border">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <button
            type="button"
            onClick={onToggleMode}
            className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-semibold underline underline-offset-2"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

