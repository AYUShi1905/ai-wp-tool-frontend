import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  icon: Icon,
  iconClassName,
  closeOnOutsideClick = true,
  closeOnEsc = true,
  maxWidth = 'max-w-lg',
  maxHeight = 'max-h-[90vh]',
  containerClassName = 'p-4 sm:p-6',
  className = '',
  bodyClassName = 'p-5 sm:p-6 overflow-y-auto flex-1',
  headerClassName = '',
  hideCloseButton = false,
  customHeader = null,
  hideHeader = false
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (closeOnEsc && e.key === 'Escape') onClose && onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, closeOnEsc]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${containerClassName} animate-in fade-in duration-200`}>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={closeOnOutsideClick ? onClose : undefined}
        aria-hidden="true"
      />

      {/* Dialog container */}
      <div className={`relative w-full ${maxWidth} ${maxHeight} flex flex-col bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 ${className}`}>
        {/* Header */}
        {!hideHeader && (customHeader || (
          <div className={`flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-card/50 shrink-0 ${headerClassName}`}>
            <div className="flex items-center gap-3">
              {Icon && (
                <div className={`p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl border border-brand-200 dark:border-brand-500/20 shrink-0 ${iconClassName || ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
              )}
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{title}</h3>
                {subtitle && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            {!hideCloseButton && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-border rounded-xl transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}

        {/* Content Body */}
        <div className={bodyClassName}>
          {children}
        </div>
      </div>
    </div>
  );
};
