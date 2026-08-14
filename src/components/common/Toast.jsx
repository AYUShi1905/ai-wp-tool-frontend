import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;

  const { message, type = 'success' } = toast;

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" />
  };

  const borders = {
    success: 'bg-white/95 dark:bg-dark-surface/95 border-emerald-200 dark:border-emerald-500/40 text-slate-900 dark:text-white shadow-elevated',
    error: 'bg-white/95 dark:bg-dark-surface/95 border-red-200 dark:border-red-500/40 text-slate-900 dark:text-white shadow-elevated',
    info: 'bg-white/95 dark:bg-dark-surface/95 border-brand-200 dark:border-brand-500/40 text-slate-900 dark:text-white shadow-elevated'
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-5 duration-200">
      <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-md ${borders[type] || borders.success}`}>
        {icons[type] || icons.success}
        <span className="text-xs font-semibold leading-snug tracking-wide">{message}</span>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors ml-2 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
