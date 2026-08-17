import React, { useState } from 'react';
import { 
  FileCode, 
  FileJson, 
  Palette, 
  Copy, 
  Check, 
  Download, 
  Code2, 
  Terminal,
  FileCheck,
  FilePlus2,
  FileEdit
} from 'lucide-react';

const getFileMeta = (filePath = '') => {
  const normalized = filePath.toLowerCase();
  if (normalized.endsWith('.json') || normalized.includes('acf-json')) {
    return {
      label: 'ACF Fields',
      language: 'json',
      icon: FileJson,
      color: 'text-amber-500 dark:text-amber-400',
      badgeBg: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
    };
  }
  if (normalized.endsWith('.php') || normalized.includes('template-parts')) {
    return {
      label: 'PHP Template',
      language: 'php',
      icon: FileCode,
      color: 'text-indigo-500 dark:text-indigo-400',
      badgeBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20'
    };
  }
  if (normalized.endsWith('.css') || normalized.includes('assets/css')) {
    return {
      label: 'Vanilla CSS',
      language: 'css',
      icon: Palette,
      color: 'text-sky-500 dark:text-sky-400',
      badgeBg: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400 border-sky-200 dark:border-sky-500/20'
    };
  }
  return {
    label: 'Source Code',
    language: 'text',
    icon: Code2,
    color: 'text-slate-500 dark:text-slate-400',
    badgeBg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
  };
};

export const StagedCodePreview = ({ stagedFiles = [] }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!stagedFiles || stagedFiles.length === 0) return null;

  const currentFile = stagedFiles[activeTab] || stagedFiles[0];
  const fileMeta = getFileMeta(currentFile?.path);
  const lines = (currentFile?.content || '').split('\n');

  const handleCopy = () => {
    if (!currentFile?.content) return;
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileName = currentFile.path.split('/').pop() || 'staged-file.txt';
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="my-3 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden text-slate-100 font-sans">
      
      {/* Tab Navigation Header */}
      <div className="flex items-center justify-between bg-slate-950/80 px-3 py-2 border-b border-slate-800/80 gap-2 overflow-x-auto select-none">
        
        {/* File Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
          {stagedFiles.map((file, idx) => {
            const meta = getFileMeta(file.path);
            const Icon = meta.icon;
            const fileName = file.path.split('/').pop() || file.path;
            const isActive = activeTab === idx;

            return (
              <button
                key={file.path || idx}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-slate-800/90 text-white border-slate-700 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
                <span className="font-mono text-[11px]">{fileName}</span>
                <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-mono font-semibold border ${
                  file.action === 'modify'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                }`}>
                  {file.action || 'create'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy file contents"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs border border-slate-700 transition-colors shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] text-emerald-400 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[11px]">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title="Download file"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* File Path Breadcrumb Bar */}
      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-2 truncate pr-2">
          <span className="text-slate-500">Destination:</span>
          <span className="text-brand-300 truncate">{currentFile.path}</span>
        </div>
        <div className="flex items-center gap-3 shrink-0 text-slate-400">
          <span>{lines.length} lines</span>
          <span>•</span>
          <span>{metaFormatSize(currentFile.content)}</span>
        </div>
      </div>

      {/* Code Body Container with Line Numbers */}
      <div className="overflow-x-auto max-h-[380px] scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-950 p-3 font-mono text-[12px] leading-relaxed select-text bg-[#0e131f]">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, lineIdx) => (
              <tr key={lineIdx} className="hover:bg-slate-800/40 transition-colors">
                <td className="w-10 pr-4 text-right text-slate-600 select-none font-mono text-[11px] align-top py-0.5">
                  {lineIdx + 1}
                </td>
                <td className="text-slate-200 whitespace-pre font-mono align-top py-0.5 pr-4">
                  {formatCodeLine(line, fileMeta.language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Simple byte size formatter
function metaFormatSize(content = '') {
  const bytes = new Blob([content]).size;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// Lightweight syntax highlighting token renderer for clean visual display
function formatCodeLine(line = '', language = 'text') {
  if (!line) return <span> </span>;

  // JSON syntax accents
  if (language === 'json') {
    if (line.includes('":')) {
      const parts = line.split(/(".*?"):\s*/);
      if (parts.length >= 3) {
        return (
          <span>
            {parts[0]}
            <span className="text-sky-300 font-semibold">{parts[1]}</span>
            <span className="text-slate-400">: </span>
            <span className="text-emerald-300">{parts.slice(2).join('')}</span>
          </span>
        );
      }
    }
  }

  // PHP syntax accents
  if (language === 'php') {
    if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')) {
      return <span className="text-slate-500 italic">{line}</span>;
    }
    if (line.includes('<?php') || line.includes('?>')) {
      return <span className="text-amber-400 font-bold">{line}</span>;
    }
    if (line.includes('get_sub_field') || line.includes('get_field') || line.includes('have_rows')) {
      return (
        <span>
          {line.replace(/(get_sub_field|get_field|have_rows|esc_html|the_row)/g, '%%$1%%').split('%%').map((segment, i) => {
            if (['get_sub_field', 'get_field', 'have_rows', 'esc_html', 'the_row'].includes(segment)) {
              return <span key={i} className="text-purple-400 font-bold">{segment}</span>;
            }
            return <span key={i}>{segment}</span>;
          })}
        </span>
      );
    }
  }

  // CSS syntax accents
  if (language === 'css') {
    if (line.trim().startsWith('/*')) {
      return <span className="text-slate-500 italic">{line}</span>;
    }
    if (line.includes('{') || line.includes('}')) {
      return <span className="text-purple-300 font-semibold">{line}</span>;
    }
    if (line.includes(':')) {
      const [prop, ...val] = line.split(':');
      return (
        <span>
          <span className="text-sky-300">{prop}</span>
          <span className="text-slate-400">:</span>
          <span className="text-emerald-300">{val.join(':')}</span>
        </span>
      );
    }
  }

  return <span>{line}</span>;
}
