import React, { useEffect } from 'react';
import { X, ExternalLink, Download, Image as ImageIcon } from 'lucide-react';

export const ImageLightboxModal = ({
  isOpen,
  onClose,
  imageSrc,
  imageName = 'Image Preview',
  imageSize = ''
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !imageSrc) return null;

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = imageSrc;
      link.download = imageName || 'mockup_screenshot.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      window.open(imageSrc, '_blank');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Dark Blur Backdrop */}
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md transition-opacity" aria-hidden="true" />

      {/* Lightbox Dialog Container */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl w-full flex flex-col max-h-[92vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200"
      >
        {/* Header Action Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/90 border-b border-slate-800 text-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <div className="p-2 rounded-xl bg-slate-800 text-brand-400 border border-slate-700 shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-white truncate" title={imageName}>
                {imageName}
              </h3>
              {imageSize && (
                <span className="text-[10px] text-slate-400 font-mono">
                  {imageSize}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Download image"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>

            {/* Open in New Tab Button */}
            <a
              href={imageSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Open full image in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Tab</span>
            </a>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Display Area */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#080b11] min-h-[240px]">
          <img
            src={imageSrc}
            alt={imageName}
            className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-lg border border-slate-800/80"
          />
        </div>
      </div>
    </div>
  );
};

export default ImageLightboxModal;
