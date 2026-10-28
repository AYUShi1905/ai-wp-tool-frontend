import React, { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import { 
  FileCode, 
  FileJson, 
  Palette, 
  Copy, 
  Check, 
  Code2, 
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  RotateCcw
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
    badgeBg: 'bg-slate-100 text-slate-700 dark:bg-dark-card dark:text-slate-300 border-slate-200 dark:border-dark-border'
  };
};

export const StagedCodePreview = memo(({ 
  stagedFiles = [], 
  isEditable = false,
  onUpdateFileContent,
  onRevertFileContent
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const currentFile = stagedFiles[activeTab] || stagedFiles[0];
  const fileMeta = useMemo(() => getFileMeta(currentFile?.path), [currentFile?.path]);

  // Local edit buffer so keystrokes don't thrash parent SiteContext state
  const [localContent, setLocalContent] = useState(currentFile?.content || '');
  const debounceTimerRef = useRef(null);
  const pendingContentRef = useRef(null);
  const activeTabRef = useRef(activeTab);

  activeTabRef.current = activeTab;

  // Flush any pending debounced edits to parent SiteContext
  const flushPendingContent = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (pendingContentRef.current !== null && onUpdateFileContent) {
      onUpdateFileContent(activeTabRef.current, pendingContentRef.current);
      pendingContentRef.current = null;
    }
  }, [onUpdateFileContent]);

  // Keep localContent in sync when activeTab or currentFile changes
  useEffect(() => {
    flushPendingContent();
    setLocalContent(currentFile?.content || '');
  }, [activeTab, currentFile?.path]);

  // If external file content changed (e.g. AI revised or reset), update local buffer if not in middle of dirty edit
  useEffect(() => {
    if (pendingContentRef.current === null) {
      setLocalContent(currentFile?.content || '');
    }
  }, [currentFile?.content]);

  // Cleanup: flush on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (pendingContentRef.current !== null && onUpdateFileContent) {
        onUpdateFileContent(activeTabRef.current, pendingContentRef.current);
      }
    };
  }, [onUpdateFileContent]);

  const lines = useMemo(() => {
    const textToSplit = isEditMode ? localContent : (currentFile?.content || '');
    return textToSplit.split('\n');
  }, [isEditMode, localContent, currentFile?.content]);

  if (!stagedFiles || stagedFiles.length === 0) return null;

  const handleCopy = () => {
    const textToCopy = isEditMode ? localContent : (currentFile?.content || '');
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCodeChange = (newCode) => {
    setLocalContent(newCode);
    pendingContentRef.current = newCode;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      if (onUpdateFileContent) {
        onUpdateFileContent(activeTabRef.current, newCode);
      }
      pendingContentRef.current = null;
    }, 300);
  };

  const handleToggleEditMode = () => {
    if (isEditMode) {
      flushPendingContent();
    }
    setIsEditMode((prev) => !prev);
  };

  const handleRevert = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pendingContentRef.current = null;
    if (onRevertFileContent) {
      onRevertFileContent(activeTab);
    }
  };

  const handleSelectTab = (idx) => {
    flushPendingContent();
    setActiveTab(idx);
    setIsDropdownOpen(false);
  };

  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd, value } = e.target;
      const updated = value.substring(0, selectionStart) + '  ' + value.substring(selectionEnd);
      handleCodeChange(updated);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = selectionStart + 2;
        }
      }, 0);
    }
  };

  return (
    <div className="my-3 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden text-slate-100 font-sans">
      
      {/* Header with Dropdown File Selector, Edit Mode Toggle & Copy Action */}
      <div className="relative flex items-center justify-between bg-slate-950/80 px-3 py-2 border-b border-slate-800/80 gap-2 select-none">
        
        {/* Dropdown File Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800/90 hover:bg-slate-800 text-white border border-slate-700 transition-all shadow-xs cursor-pointer"
          >
            <fileMeta.icon className={`w-3.5 h-3.5 ${fileMeta.color}`} />
            <span className="font-mono text-[11px] max-w-[140px] sm:max-w-[220px] truncate">
              {currentFile.path.split('/').pop() || currentFile.path}
            </span>
            <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-mono font-semibold border ${
              currentFile.action === 'modify'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
            }`}>
              {currentFile.action || 'create'}
            </span>
            {currentFile.is_user_modified && (
              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded font-mono font-semibold bg-indigo-500/25 text-indigo-300 border border-indigo-500/30">
                Edited
              </span>
            )}
            {stagedFiles.length > 1 && (
              <span className="text-[10px] text-slate-400 font-mono">
                ({activeTab + 1}/{stagedFiles.length})
              </span>
            )}
            {isDropdownOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {/* Vertical Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-64 sm:w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-30 space-y-1">
              <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Select Staged File ({stagedFiles.length})
              </div>
              {stagedFiles.map((file, idx) => {
                const meta = getFileMeta(file.path);
                const Icon = meta.icon;
                const fileName = file.path.split('/').pop() || file.path;
                const isActive = activeTab === idx;

                return (
                  <button
                    key={file.path || idx}
                    type="button"
                    onClick={() => handleSelectTab(idx)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-800 text-white font-medium border border-slate-600'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${meta.color}`} />
                      <span className="font-mono text-[11px] truncate">{fileName}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {file.is_user_modified && (
                        <span className="text-[9px] uppercase px-1 py-0.2 rounded font-mono font-semibold bg-indigo-500/25 text-indigo-300 border border-indigo-500/30">
                          Edited
                        </span>
                      )}
                      <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-mono font-semibold border ${
                        file.action === 'modify'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}>
                        {file.action || 'create'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons: Edit Mode Toggle & Copy */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!isEditable && (
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline px-1">
              Read-only
            </span>
          )}
          {/* Reset File Button if modified */}
          {isEditable && currentFile.is_user_modified && onRevertFileContent && (
            <button
              type="button"
              onClick={handleRevert}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-200 border border-indigo-500/40 transition-all shadow-2xs cursor-pointer"
              title="Discard custom modifications to this file and restore original code"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="text-[11px]">Reset File</span>
            </button>
          )}

          {/* Edit Mode Toggle Button */}
          {isEditable && (
            <button
              type="button"
              onClick={handleToggleEditMode}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all shadow-2xs cursor-pointer ${
                isEditMode
                  ? 'bg-brand-600 hover:bg-brand-700 text-white border-brand-500 ring-1 ring-brand-400/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border-slate-700'
              }`}
              title={isEditMode ? "Switch to formatted Preview mode" : "Edit this staged code file directly"}
            >
              {isEditMode ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Preview</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-3.5 h-3.5 text-brand-400" />
                  <span className="text-[11px]">Edit Mode</span>
                </>
              )}
            </button>
          )}

          {/* Copy Action Button */}
          <button
            type="button"
            onClick={handleCopy}
            title="Copy file contents"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs border border-slate-700 transition-colors shadow-2xs cursor-pointer"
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
        </div>
      </div>

      {/* File Path Breadcrumb Bar */}
      <div className="px-4 py-1.5 bg-slate-900/90 border-b border-slate-800/60 flex items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-2 truncate">
          <span className="text-slate-500">Destination:</span>
          <span className="text-brand-300 truncate">{currentFile.path}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {currentFile.is_user_modified ? (
            <span className="text-[10px] text-amber-400 font-sans font-medium shrink-0 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>Unsaved manual edits</span>
            </span>
          ) : isEditMode ? (
            <span className="text-[10px] text-brand-400 font-sans font-medium shrink-0">
              Editing Mode Active
            </span>
          ) : null}
        </div>
      </div>

      {/* Code Body: Editable Textarea in Edit Mode OR Syntax-Highlighted Table in Preview Mode */}
      {isEditMode ? (
        <div className="relative flex bg-[#0e131f] text-slate-200 font-mono text-xs max-h-[420px] h-[380px] overflow-hidden">
          {/* Synchronized Line Numbers */}
          <div
            ref={lineNumbersRef}
            className="w-12 py-3 pr-2.5 text-right text-slate-500 select-none bg-[#0a0e17] border-r border-slate-800 shrink-0 font-mono text-xs overflow-hidden leading-[21px]"
          >
            {lines.map((_, i) => (
              <div key={i} className="h-[21px] leading-[21px]">{i + 1}</div>
            ))}
          </div>

          {/* Textarea Code Editor */}
          <div className="flex-1 h-full overflow-hidden relative">
            <textarea
              ref={textareaRef}
              value={localContent}
              onChange={(e) => handleCodeChange(e.target.value)}
              onBlur={flushPendingContent}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              placeholder="Edit code here..."
              spellCheck={false}
              wrap="off"
              autoCapitalize="off"
              autoComplete="off"
              className="w-full h-full p-3 bg-transparent text-slate-100 font-mono text-xs leading-[21px] resize-none outline-none border-none whitespace-pre overflow-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-950 focus:ring-0 select-text"
            />
          </div>
        </div>
      ) : (
        /* Formatted Preview Mode */
        <div className="overflow-auto max-h-[420px] scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-950 p-3 font-mono text-xs leading-[21px] select-text bg-[#0e131f]">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, lineIdx) => (
                <tr key={lineIdx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="w-10 pr-4 text-right text-slate-500 select-none font-mono text-xs align-top py-0.5 leading-[21px]">
                    {lineIdx + 1}
                  </td>
                  <td className="text-slate-200 whitespace-pre font-mono align-top py-0.5 pr-4 leading-[21px]">
                    {formatCodeLine(line, fileMeta.language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
});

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
