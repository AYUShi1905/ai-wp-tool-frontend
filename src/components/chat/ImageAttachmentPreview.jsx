import React from 'react';
import { X, Image as ImageIcon } from 'lucide-react';

export const ImageAttachmentPreview = ({ attachments, onRemove }) => {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 bg-dark-surface/90 border-t border-dark-border rounded-t-2xl animate-in fade-in slide-in-from-bottom-2 duration-150">
      {attachments.map((file, idx) => (
        <div
          key={file.id || idx}
          className="group relative flex items-center gap-2 px-2.5 py-1.5 bg-dark-card border border-dark-border rounded-xl text-xs text-slate-200"
        >
          {file.previewUrl ? (
            <img
              src={file.previewUrl}
              alt={file.name}
              className="w-7 h-7 rounded-lg object-cover border border-dark-border"
            />
          ) : (
            <div className="p-1 bg-brand-500/10 text-brand-400 rounded-lg">
              <ImageIcon className="w-4 h-4" />
            </div>
          )}

          <div className="flex flex-col max-w-[120px]">
            <span className="truncate font-medium text-[11px]">{file.name}</span>
            <span className="text-[9px] text-slate-400">{file.size || 'Image'}</span>
          </div>

          <button
            type="button"
            onClick={() => onRemove(idx)}
            className="p-1 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
