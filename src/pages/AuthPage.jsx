import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bot, Sparkles, Globe, Shield, Zap } from 'lucide-react';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';

export const AuthPage = ({ defaultMode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isSignIn = defaultMode 
    ? defaultMode === 'signin' 
    : location.pathname === '/login' || location.pathname === '/auth/login' || location.pathname === '/';

  const handleToggleMode = () => {
    navigate(isSignIn ? '/register' : '/login');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-dark-bg flex items-center justify-center p-4 sm:p-6 lg:p-8 py-8 sm:py-12 relative overflow-y-auto overflow-x-hidden transition-colors duration-150">
      {/* Decorative Background Glows (isolated to avoid horizontal scrollbar) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 dark:bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 dark:purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-5xl my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center z-10">
        {/* Left Hero Branding Column */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-500/10 dark:border-brand-500/20 dark:text-brand-300 text-xs font-semibold shadow-xs">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>AI Remote Site Management Workspace</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Manage Multiple Remote Sites with <span className="text-brand-600 dark:text-brand-400">Context Isolation</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed mx-auto lg:mx-0">
            Execute posts, manage drafts, analyze visual media, and run AI commands on your connected WordPress sites without mixing site contexts or credentials.
          </p>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface/80 border border-slate-200 dark:border-dark-border flex items-start gap-3 shadow-xs">
              <div className="p-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-xl shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Multi-Site</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Connect Host URL, User, Pass</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface/80 border border-slate-200 dark:border-dark-border flex items-start gap-3 shadow-xs">
              <div className="p-2 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Context Isolation</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Strict per-site chat state</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface/80 border border-slate-200 dark:border-dark-border flex items-start gap-3 shadow-xs">
              <div className="p-2 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 rounded-xl shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Image Uploads</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">+ Plus attachment support</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Card Column */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
          <div className="bg-white dark:bg-dark-surface/90 border border-slate-200 dark:border-dark-border rounded-3xl p-6 sm:p-8 shadow-elevated backdrop-blur-md">
            {/* Header Brand Badge */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-600/25">
                <Bot className="w-6 h-6" />
              </div>
            </div>

            {/* Auth Form Render */}
            {isSignIn ? (
              <SignInForm onToggleMode={handleToggleMode} />
            ) : (
              <SignUpForm onToggleMode={handleToggleMode} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
