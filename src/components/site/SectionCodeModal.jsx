import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  FileCode, 
  Palette, 
  FileJson, 
  Code2, 
  Maximize2, 
  Minimize2,
  Layers,
  FileCheck,
  AlertCircle
} from 'lucide-react';

const formatFileSize = (bytes) => {
  if (!bytes || isNaN(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const SectionCodeModal = ({ section, onClose }) => {
  const [activeTab, setActiveTab] = useState('template_php');
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Close on Escape key & disable body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const tabs = useMemo(() => [
    { 
      key: 'template_php', 
      label: 'PHP Template', 
      lang: 'php', 
      icon: FileCode, 
      color: 'text-indigo-500 dark:text-indigo-400',
      file: section?.files?.template_php 
    },
    { 
      key: 'css', 
      label: 'CSS Styles', 
      lang: 'css', 
      icon: Palette, 
      color: 'text-sky-500 dark:text-sky-400',
      file: section?.files?.css 
    },
    { 
      key: 'js', 
      label: 'JavaScript', 
      lang: 'javascript', 
      icon: Code2, 
      color: 'text-amber-500 dark:text-amber-400',
      file: section?.files?.js 
    },
    { 
      key: 'acf_json', 
      label: 'ACF JSON', 
      lang: 'json', 
      icon: FileJson, 
      color: 'text-emerald-500 dark:text-emerald-400',
      file: section?.files?.acf_json 
    },
  ], [section?.files]);

  const currentTab = tabs.find((t) => t.key === activeTab) || tabs[0];
  const currentFile = currentTab?.file;

  const lines = useMemo(() => {
    if (!currentFile?.content) return [];
    return currentFile.content.split('\n');
  }, [currentFile?.content]);

  const handleCopy = () => {
    if (!currentFile?.content) return;
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!section) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-150"
      onClick={onClose}
    >
      {/* Dark Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity" />

      {/* Modal Dialog Card */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full bg-[#0a0e17] text-slate-200 border border-slate-800 rounded-2xl shadow-elevated flex flex-col overflow-hidden z-10 transition-all ${
          isFullscreen 
            ? 'w-[98vw] max-w-[98vw] h-[96vh] max-h-[96vh]' 
            : 'max-w-5xl h-[82vh] max-h-[88vh]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-[#0d121f] border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="p-2 rounded-xl bg-brand-500/15 text-brand-400 border border-brand-500/25 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-white tracking-tight truncate">
                  {section.name || section.slug}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-brand-500/15 text-brand-300 border border-brand-500/30">
                  {section.slug}
                </span>
                {section.field_count !== undefined && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                    {section.field_count} {section.field_count === 1 ? 'field' : 'fields'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                Relative path: <span className="text-slate-300">{currentFile?.relative_path || 'N/A'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentFile?.exists && currentFile?.content && (
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition-all shadow-xs cursor-pointer"
                title="Copy code to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 text-[11px] font-semibold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[11px]">Copy Code</span>
                  </>
                )}
              </button>
            )}

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 shrink-0 overflow-x-auto">
          <div className="flex space-x-1 min-w-max">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isSelected = activeTab === tab.key;
              const fileExists = tab.file?.exists;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-brand-500 text-white bg-slate-900/90'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                  }`}
                >
                  <TabIcon className={`w-3.5 h-3.5 ${tab.color}`} />
                  <span>{tab.label}</span>
                  {fileExists ? (
                    <span 
                      className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-2xs" 
                      title="File exists on remote WordPress theme"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-500 italic font-mono">
                      (not found)
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {currentFile?.exists && (
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline px-2">
              {formatFileSize(currentFile.size_bytes)}
            </span>
          )}
        </div>

        {/* Code Content Body */}
        <div className="flex-1 overflow-auto bg-[#070a10] font-mono text-xs select-text">
          {!currentFile?.exists ? (
            <div className="h-full flex flex-col items-center justify-center p-12 text-slate-500 space-y-2 text-center">
              <AlertCircle className="w-8 h-8 text-slate-600 mb-1" />
              <p className="font-semibold text-slate-400">File Does Not Exist</p>
              <p className="text-xs text-slate-500 max-w-sm">
                This section bundle does not have a <code className="text-slate-400 bg-slate-900 px-1 py-0.5 rounded">{currentTab.label}</code> file on the remote server.
              </p>
            </div>
          ) : !currentFile.content ? (
            <div className="h-full flex flex-col items-center justify-center p-12 text-slate-500 space-y-2 text-center">
              <FileCheck className="w-8 h-8 text-slate-600 mb-1" />
              <p className="font-semibold text-slate-400">Content Not Loaded</p>
              <p className="text-xs text-slate-500 max-w-sm">
                File content was not embedded in this request. Ensure <code className="text-slate-400 bg-slate-900 px-1 py-0.5 rounded">include_content=true</code> was passed.
              </p>
            </div>
          ) : (
            <div className="p-3">
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                      <td className="w-10 pr-4 text-right text-slate-600 select-none font-mono text-xs align-top py-0.5 leading-[20px] border-r border-slate-900">
                        {idx + 1}
                      </td>
                      <td className="text-slate-200 whitespace-pre font-mono align-top py-0.5 pl-4 pr-2 leading-[20px] overflow-x-auto">
                        {line || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-800 bg-[#0d121f] flex items-center justify-between text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>Size: {formatFileSize(currentFile?.size_bytes)}</span>
            {lines.length > 0 && <span>• {lines.length} lines</span>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionCodeModal;
