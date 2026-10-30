import React, { useState } from 'react';
import { X, Image as ImageIcon, Link as LinkIcon, Upload, Eye } from 'lucide-react';
import { ImageLightboxModal } from './ImageLightboxModal';

export const ImageAttachmentPreview = ({ attachments, onRemove }) => {
  const [failedImages, setFailedImages] = useState({});
  const [previewImg, setPreviewImg] = useState(null);

  if (!attachments || attachments.length === 0) return null;

  const handleImageError = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 p-2 bg-white/95 dark:bg-dark-surface/90 border-b border-slate-200 dark:border-dark-border animate-in fade-in slide-in-from-bottom-2 duration-150">
        {attachments.map((item, idx) => {
          const itemId = item.id || idx;
          const isUrlType = item.type === 'url' || (!item.file && item.url);
          const hasError = failedImages[itemId];

          return (
            <div
              key={itemId}
              className="group relative flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-800 dark:text-slate-200 shadow-xs"
            >
              {item.previewUrl && !hasError ? (
                <div 
                  role="button"
                  tabIndex={0}
                  aria-label={`Preview full image: ${item.name || 'Attached Image'}`}
                  onClick={() => setPreviewImg({
                    src: item.previewUrl,
                    name: item.name || 'Attached Image',
                    size: isUrlType ? 'Web URL' : item.size || ''
                  })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewImg({
                        src: item.previewUrl,
                        name: item.name || 'Attached Image',
                        size: isUrlType ? 'Web URL' : item.size || ''
                      });
                    }
                  }}
                  className="relative cursor-pointer group/thumb focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
                  title="Click to preview full image"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    onError={() => handleImageError(itemId)}
                    className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-dark-border bg-slate-100 group-hover/thumb:opacity-90 transition-opacity"
                  />
                  <div className={`absolute -bottom-1 -right-1 p-0.5 rounded-full ${
                    isUrlType ? 'bg-purple-600 text-white' : 'bg-brand-600 text-white'
                  }`}>
                    {isUrlType ? <LinkIcon className="w-2 h-2" /> : <Upload className="w-2 h-2" />}
                  </div>
                </div>
              ) : (
                <div className={`p-1.5 rounded-lg ${
                  isUrlType
                    ? 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400'
                    : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                }`}>
                  {isUrlType ? <LinkIcon className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                </div>
              )}

              <div className="flex flex-col max-w-[130px]">
                <span className="truncate font-medium text-[11px] text-slate-800 dark:text-slate-200" title={item.url || item.name}>
                  {item.name}
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  {isUrlType ? 'Web Image' : item.size || 'File'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors cursor-pointer"
                title="Remove attachment"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <ImageLightboxModal
        isOpen={Boolean(previewImg)}
        onClose={() => setPreviewImg(null)}
        imageSrc={previewImg?.src}
        imageName={previewImg?.name}
        imageSize={previewImg?.size}
      />
    </>
  );
};
