import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const Toast = ({ toast, toasts, onClose }) => {
  const items = Array.isArray(toasts) ? toasts : toast ? [toast] : [];
  if (items.length === 0) return null;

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
    <div className="fixed bottom-6 right-4 sm:right-6 z-[100] flex flex-col items-end gap-2.5 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-md">
      {items.map((item) => {
        const { id, message, type = 'success' } = item;
        return (
          <div
            key={id || message}
            className={`pointer-events-auto flex items-center gap-3 px-4 sm:px-5 py-3 rounded-2xl border backdrop-blur-md transition-all animate-in fade-in slide-in-from-bottom-4 duration-200 shadow-elevated w-auto max-w-full ${
              borders[type] || borders.success
            }`}
          >
            {icons[type] || icons.success}
            <span className="text-xs font-semibold leading-snug tracking-wide truncate sm:whitespace-normal">
              {message}
            </span>
            <button
              onClick={() => onClose && onClose(id)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors ml-2 shrink-0 cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
