import React from 'react';
import { X, Image as ImageIcon } from 'lucide-react';

export const ImageAttachmentPreview = ({ attachments, onRemove }) => {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-white/95 dark:bg-dark-surface/90 border-b border-slate-200 dark:border-dark-border animate-in fade-in slide-in-from-bottom-2 duration-150">
      {attachments.map((file, idx) => (
        <div
          key={file.id || idx}
          className="group relative flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-800 dark:text-slate-200 shadow-xs"
        >
          {file.previewUrl ? (
            <img
              src={file.previewUrl}
              alt={file.name}
              className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-dark-border"
            />
          ) : (
            <div className="p-1 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-lg">
              <ImageIcon className="w-4 h-4" />
            </div>
          )}

          <div className="flex flex-col max-w-[120px]">
            <span className="truncate font-medium text-[11px] text-slate-800 dark:text-slate-200">{file.name}</span>
            <span className="text-[9px] text-slate-500 dark:text-slate-400">{file.size || 'Image'}</span>
          </div>

          <button
            type="button"
            onClick={() => onRemove(idx)}
            className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
