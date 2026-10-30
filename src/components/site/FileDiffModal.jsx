import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Columns, 
  AlignJustify, 
  FileCode, 
  FilePlus, 
  FileDiff, 
  Copy, 
  Check, 
  Layers, 
  Plus, 
  Minus, 
  CheckCircle2, 
  Maximize2,
  Minimize2,
  Code2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { siteService } from '../../services/siteService';

/**
 * Fast Longest-Common-Subsequence word/token diffing for modified lines.
 * Highlights exact words and tokens that changed within adjacent replacement lines.
 */
function computeWordDiff(oldText = '', newText = '') {
  if (!oldText && !newText) return { oldParts: [], newParts: [] };
  if (!oldText) return { oldParts: [], newParts: [{ text: newText, changed: true }] };
  if (!newText) return { oldParts: [{ text: oldText, changed: true }], newParts: [] };
  if (oldText === newText) {
    return {
      oldParts: [{ text: oldText, changed: false }],
      newParts: [{ text: newText, changed: false }]
    };
  }

  // Tokenize preserving whitespace and delimiters
  const tokenize = (str) => str.match(/\s+|[a-zA-Z0-9_]+|[^\s\w]/g) || [str];
  const oldTokens = tokenize(oldText);
  const newTokens = tokenize(newText);

  const m = oldTokens.length;
  const n = newTokens.length;

  // Protect performance if lines are unusually long
  if (m * n > 2500) {
    return {
      oldParts: [{ text: oldText, changed: true }],
      newParts: [{ text: newText, changed: true }]
    };
  }

  // DP table
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (oldTokens[i] === newTokens[j]) {
        dp[i + 1][j + 1] = dp[i][j] + 1;
      } else {
        dp[i + 1][j + 1] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  // Backtrack to assemble diff tokens
  let i = m, j = n;
  const oldTokensResult = [];
  const newTokensResult = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldTokens[i - 1] === newTokens[j - 1]) {
      oldTokensResult.unshift({ text: oldTokens[i - 1], changed: false });
      newTokensResult.unshift({ text: newTokens[j - 1], changed: false });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      newTokensResult.unshift({ text: newTokens[j - 1], changed: true });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      oldTokensResult.unshift({ text: oldTokens[i - 1], changed: true });
      i--;
    }
  }

  // Merge contiguous tokens with same changed flag
  const merge = (tokens) => {
    const merged = [];
    for (const t of tokens) {
      if (merged.length > 0 && merged[merged.length - 1].changed === t.changed) {
        merged[merged.length - 1].text += t.text;
      } else {
        merged.push({ text: t.text, changed: t.changed });
      }
    }
    return merged;
  };

  return {
    oldParts: merge(oldTokensResult),
    newParts: merge(newTokensResult)
  };
}

/**
 * Parses a standard unified diff string into paired side-by-side rows and unified rows
 */
function parseDiffPayload(diffString = '') {
  if (!diffString || typeof diffString !== 'string') return { splitRows: [], unifiedRows: [] };

  const rawLines = diffString.split('\n');
  const unifiedRows = [];
  const splitRows = [];

  let oldLineNum = 0;
  let newLineNum = 0;

  // Temporary buffers to pair consecutive deletions and additions in split view
  let pendingDeletions = [];
  let pendingAdditions = [];

  const flushPendingPairs = () => {
    if (pendingDeletions.length === 0 && pendingAdditions.length === 0) return;

    const maxLen = Math.max(pendingDeletions.length, pendingAdditions.length);
    for (let k = 0; k < maxLen; k++) {
      const del = pendingDeletions[k];
      const add = pendingAdditions[k];

      if (del && add) {
        // Both sides changed: pair them and compute word-level diff
        const { oldParts, newParts } = computeWordDiff(del.content, add.content);
        splitRows.push({
          type: 'pair_modified',
          left: {
            lineNum: del.lineNum,
            type: 'deletion',
            content: del.content,
            parts: oldParts
          },
          right: {
            lineNum: add.lineNum,
            type: 'addition',
            content: add.content,
            parts: newParts
          }
        });
      } else if (del) {
        // Only left deletion
        splitRows.push({
          type: 'pair_deletion_only',
          left: {
            lineNum: del.lineNum,
            type: 'deletion',
            content: del.content,
            parts: [{ text: del.content, changed: true }]
          },
          right: {
            lineNum: null,
            type: 'empty',
            content: '',
            parts: []
          }
        });
      } else if (add) {
        // Only right addition
        splitRows.push({
          type: 'pair_addition_only',
          left: {
            lineNum: null,
            type: 'empty',
            content: '',
            parts: []
          },
          right: {
            lineNum: add.lineNum,
            type: 'addition',
            content: add.content,
            parts: [{ text: add.content, changed: true }]
          }
        });
      }
    }

    pendingDeletions = [];
    pendingAdditions = [];
  };

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i];

    // 1. Chunk header: @@ -150,3 +150,6 @@
    const chunkMatch = raw.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);
    if (chunkMatch) {
      flushPendingPairs();
      oldLineNum = parseInt(chunkMatch[1], 10);
      newLineNum = parseInt(chunkMatch[2], 10);

      const chunkRow = {
        type: 'chunk_header',
        content: raw,
        oldNum: null,
        newNum: null
      };
      unifiedRows.push(chunkRow);
      splitRows.push({
        type: 'chunk_header',
        content: raw
      });
      continue;
    }

    // 2. Diff file headers: --- a/file or +++ b/file
    if (raw.startsWith('---') || raw.startsWith('+++')) {
      flushPendingPairs();
      const headerRow = {
        type: 'file_header',
        content: raw,
        oldNum: null,
        newNum: null
      };
      unifiedRows.push(headerRow);
      splitRows.push({
        type: 'file_header',
        content: raw
      });
      continue;
    }

    // 3. Addition line: +
    if (raw.startsWith('+')) {
      const content = raw.substring(1);
      unifiedRows.push({
        type: 'addition',
        content,
        oldNum: null,
        newNum: newLineNum
      });
      pendingAdditions.push({
        lineNum: newLineNum,
        content
      });
      newLineNum++;
      continue;
    }

    // 4. Deletion line: -
    if (raw.startsWith('-')) {
      const content = raw.substring(1);
      unifiedRows.push({
        type: 'deletion',
        content,
        oldNum: oldLineNum,
        newNum: null
      });
      pendingDeletions.push({
        lineNum: oldLineNum,
        content
      });
      oldLineNum++;
      continue;
    }

    // 5. Context / unchanged line
    flushPendingPairs();
    const content = raw.startsWith(' ') ? raw.substring(1) : raw;
    const curOld = oldLineNum > 0 ? oldLineNum : null;
    const curNew = newLineNum > 0 ? newLineNum : null;

    unifiedRows.push({
      type: 'context',
      content,
      oldNum: curOld,
      newNum: curNew
    });

    splitRows.push({
      type: 'pair_context',
      left: {
        lineNum: curOld,
        type: 'context',
        content,
        parts: [{ text: content, changed: false }]
      },
      right: {
        lineNum: curNew,
        type: 'context',
        content,
        parts: [{ text: content, changed: false }]
      }
    });

    if (oldLineNum > 0) oldLineNum++;
    if (newLineNum > 0) newLineNum++;
  }

  flushPendingPairs();

  return { splitRows, unifiedRows };
}

export const FileDiffModal = ({
  isOpen,
  onClose,
  file,
  jobId = '',
  siteId = null
}) => {
  const getInitialViewMode = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return 'unified';
    }
    return 'split';
  };

  const [copied, setCopied] = useState(false);
  const [diffViewMode, setDiffViewMode] = useState(getInitialViewMode); // 'split' | 'unified' | 'raw'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadedDiff, setLoadedDiff] = useState(file?.diff ?? null);
  const [isLoadingDiff, setIsLoadingDiff] = useState(false);
  const [diffFetchError, setDiffFetchError] = useState('');

  // Responsive view mode: Auto-switch to unified diff on mobile/tablet viewports (< 1024px)
  useEffect(() => {
    if (!isOpen) return;

    const checkViewportMode = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setDiffViewMode((current) => (current === 'split' ? 'unified' : current));
      }
    };

    checkViewportMode();
    window.addEventListener('resize', checkViewportMode);
    return () => window.removeEventListener('resize', checkViewportMode);
  }, [isOpen]);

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

  // On-demand diff loading if diff payload was omitted or fetched eagerly without diff
  useEffect(() => {
    setLoadedDiff(file?.diff ?? null);
    setDiffFetchError('');

    const targetJobId = jobId || file?.jobId;
    const isDiffMissing = file?.diff === null || file?.diff === undefined;

    if (isOpen && file && isDiffMissing && targetJobId && siteId) {
      let isMounted = true;
      setIsLoadingDiff(true);

      const fetchOnDemand = async () => {
        try {
          const batchLogs = await siteService.getBatchBackupDiff(siteId, targetJobId);
          if (!isMounted) return;

          const matchedLog = Array.isArray(batchLogs)
            ? batchLogs.find(
                (l) =>
                  l.id === file.id ||
                  (l.relative_path && l.relative_path === (file.relativePath || file.relative_path)) ||
                  (l.remote_path && l.remote_path === (file.remotePath || file.remote_path))
              )
            : null;

          if (matchedLog && matchedLog.diff !== undefined && matchedLog.diff !== null) {
            setLoadedDiff(matchedLog.diff);
          } else {
            setDiffFetchError('Detailed diff text not available for this record.');
          }
        } catch (err) {
          if (!isMounted) return;
          console.warn('Failed to load on-demand diff:', err.message);
          setDiffFetchError('Failed to load file diff details.');
        } finally {
          if (isMounted) {
            setIsLoadingDiff(false);
          }
        }
      };

      fetchOnDemand();
      return () => {
        isMounted = false;
      };
    }
  }, [isOpen, file?.id, file?.diff, file?.relativePath, file?.relative_path, file?.remotePath, file?.remote_path, jobId, file?.jobId, siteId]);

  const diffPayload = (loadedDiff !== null && loadedDiff !== undefined) ? loadedDiff : file?.diff;

  const { splitRows, unifiedRows } = useMemo(() => {
    if (file?.patchType === 'text_unified_diff' || file?.patch_type === 'text_unified_diff') {
      return parseDiffPayload(typeof diffPayload === 'string' ? diffPayload : '');
    }
    return { splitRows: [], unifiedRows: [] };
  }, [diffPayload, file?.patchType, file?.patch_type]);

  if (!isOpen || !file) return null;

  const isDeleted = (file.changeType || file.change_type) === 'deleted' || file.tag === 'Deleted';
  const patchType = file.patchType || file.patch_type || (file.changeType === 'created' ? 'file_create' : 'text_unified_diff');
  const path = file.relativePath || file.relative_path || file.remotePath || 'file';
  const linesAdded = file.linesAdded ?? file.lines_added ?? 0;
  const linesRemoved = file.linesRemoved ?? file.lines_removed ?? 0;

  const handleCopyRaw = () => {
    const textToCopy = typeof diffPayload === 'object' && diffPayload !== null
      ? JSON.stringify(diffPayload, null, 2)
      : String(diffPayload || '');
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-150"
      onClick={onClose}
    >
      {/* Dark Backdrop */}
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs transition-opacity" />

      {/* Modal Dialog Container */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full bg-[#0a0e17] text-slate-200 border border-slate-800 rounded-2xl shadow-elevated flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-150 transition-all ${
          isFullscreen 
            ? 'w-[98vw] max-w-[98vw] h-[96vh] max-h-[96vh]' 
            : 'max-w-6xl max-h-[92vh] h-[85vh]'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#0d121f] border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="p-2 rounded-xl bg-brand-500/15 text-brand-400 border border-brand-500/25 shrink-0">
              {patchType === 'file_create' ? (
                <FilePlus className="w-4 h-4" />
              ) : patchType === 'json_key_delta' ? (
                <Layers className="w-4 h-4" />
              ) : (
                <FileDiff className="w-4 h-4" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`text-xs sm:text-sm font-bold font-mono truncate ${isDeleted ? 'text-rose-400 line-through opacity-90' : 'text-white'}`} title={path}>
                  {path}
                </h3>

                {/* Patch Type Badge */}
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold ${
                  isDeleted 
                    ? 'bg-rose-950/60 border border-rose-800 text-rose-400' 
                    : 'bg-slate-800/80 border border-slate-700 text-slate-300'
                }`}>
                  {isDeleted ? 'Deleted File' : patchType === 'text_unified_diff' ? 'Diff' : patchType === 'json_key_delta' ? 'JSON Delta' : 'New File'}
                </span>

                {/* GitHub-style Lines Added/Removed Badges */}
                <div className="flex items-center gap-1 font-mono text-[11px] font-bold">
                  {linesAdded > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      +{linesAdded}
                    </span>
                  )}
                  {linesRemoved > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                      -{linesRemoved}
                    </span>
                  )}
                  {linesAdded === 0 && linesRemoved === 0 && patchType !== 'file_create' && (
                    <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                      0 lines
                    </span>
                  )}
                </div>
              </div>

              {jobId && (
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                  Deployment Batch: <span className="text-slate-300">{jobId}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* View Mode Toggle (Split / Unified / Raw) */}
            {patchType === 'text_unified_diff' && (
              <div className="flex items-center p-0.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setDiffViewMode('split')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                    diffViewMode === 'split'
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Side-by-Side (Split) Diff View"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Split</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiffViewMode('unified')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                    diffViewMode === 'unified'
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Inline (Unified) Diff View"
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unified</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiffViewMode('raw')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                    diffViewMode === 'raw'
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Raw Diff Text"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Raw</span>
                </button>
              </div>
            )}

            {/* Copy Button */}
            {diffPayload && (
              <button
                type="button"
                onClick={handleCopyRaw}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                title="Copy diff payload to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 text-[11px]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[11px] hidden sm:inline">Copy</span>
                  </>
                )}
              </button>
            )}

            {/* Maximize / Fullscreen Toggle */}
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

        {/* Modal Body: Scrollable Diff Area */}
        <div className="flex-1 overflow-auto bg-[#070a10]">
          {isLoadingDiff ? (
            <div className="flex flex-col items-center justify-center p-16 space-y-3">
              <Loader2 className="w-7 h-7 text-brand-400 animate-spin" />
              <span className="text-xs text-slate-300 font-medium">Loading diff payload on demand...</span>
            </div>
          ) : diffFetchError ? (
            <div className="flex flex-col items-center justify-center p-16 space-y-2 text-center">
              <AlertCircle className="w-7 h-7 text-amber-400" />
              <span className="text-xs text-slate-300 font-medium">{diffFetchError}</span>
            </div>
          ) : (
            <>
              {/* CASE 1: Text Unified Diff */}
              {patchType === 'text_unified_diff' && (
                diffViewMode === 'raw' ? (
                  <pre className="p-4 text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre selection:bg-brand-500/30">
                    <code>{typeof diffPayload === 'string' ? diffPayload : JSON.stringify(diffPayload, null, 2)}</code>
                  </pre>
                ) : diffViewMode === 'split' ? (
              /* SIDE-BY-SIDE (SPLIT) DIFF VIEWER */
              <div className="font-mono text-xs select-text overflow-x-auto">
                {splitRows.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    No diff content available for this modified file.
                  </div>
                ) : (
                  <table className="w-full border-collapse table-fixed min-w-[700px] lg:min-w-full">
                    <thead className="bg-[#090d16] border-b border-slate-800/80 text-[11px] font-bold uppercase font-mono tracking-wider select-none sticky top-0 z-10">
                      <tr>
                        <th className="w-1/2 px-4 py-2 text-slate-400 border-r border-slate-800 text-left font-bold">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-red-500/80" />
                              <span>Original (Before)</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-normal">Removed</span>
                          </div>
                        </th>
                        <th className="w-1/2 px-4 py-2 text-slate-400 text-left font-bold">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
                              <span>Modified (After)</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-normal">Added</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {splitRows.map((row, idx) => {
                        // Chunk Header in Split Mode
                        if (row.type === 'chunk_header') {
                          return (
                            <tr key={idx} className="bg-brand-950/30 border-y border-brand-500/20 text-brand-300 font-semibold select-none">
                              <td colSpan={2} className="py-1 px-4 text-center text-[11px] tracking-wide text-brand-300 bg-brand-950/40 border-b border-brand-500/20">
                                {row.content}
                              </td>
                            </tr>
                          );
                        }

                        // File Header in Split Mode
                        if (row.type === 'file_header') {
                          return (
                            <tr key={idx} className="bg-slate-900/60 border-b border-slate-800 text-slate-500 select-none">
                              <td colSpan={2} className="py-1 px-4 text-[10px]">
                                {row.content}
                              </td>
                            </tr>
                          );
                        }

                        const left = row.left;
                        const right = row.right;

                        return (
                          <tr key={idx} className="border-b border-slate-900/40">
                            {/* LEFT COLUMN: ORIGINAL (BEFORE) */}
                            <td className={`w-1/2 align-top border-r border-slate-800/80 p-0 ${
                              left.type === 'deletion'
                                ? 'bg-red-950/25 text-red-200'
                                : left.type === 'empty'
                                ? 'bg-slate-950/40 select-none'
                                : 'bg-transparent text-slate-300 hover:bg-slate-900/30'
                            }`}>
                              <div className="flex items-start">
                                {/* Left Line Number */}
                                <span className={`w-12 py-0.5 px-2 text-right select-none text-[10px] shrink-0 border-r border-slate-800/60 font-mono ${
                                  left.type === 'deletion' ? 'text-red-400/90 font-bold bg-red-950/40' : 'text-slate-600'
                                }`}>
                                  {left.lineNum || ''}
                                </span>

                                {/* Left Marker */}
                                <span className={`w-5 py-0.5 text-center select-none text-[11px] shrink-0 ${
                                  left.type === 'deletion' ? 'text-red-400 font-bold' : 'text-transparent'
                                }`}>
                                  {left.type === 'deletion' ? '-' : ' '}
                                </span>

                                {/* Left Content with Word-level Diffs */}
                                <div className="py-0.5 px-2 whitespace-pre font-mono overflow-x-auto flex-1 leading-5">
                                  {left.type === 'empty' ? (
                                    <span>&nbsp;</span>
                                  ) : (
                                    left.parts.map((part, pIdx) => (
                                      <span 
                                        key={pIdx} 
                                        className={part.changed ? 'bg-red-500/40 text-red-100 rounded-xs px-0.5 font-semibold' : ''}
                                      >
                                        {part.text}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* RIGHT COLUMN: MODIFIED (AFTER) */}
                            <td className={`w-1/2 align-top p-0 ${
                              right.type === 'addition'
                                ? 'bg-emerald-950/25 text-emerald-200'
                                : right.type === 'empty'
                                ? 'bg-slate-950/40 select-none'
                                : 'bg-transparent text-slate-300 hover:bg-slate-900/30'
                            }`}>
                              <div className="flex items-start">
                                {/* Right Line Number */}
                                <span className={`w-12 py-0.5 px-2 text-right select-none text-[10px] shrink-0 border-r border-slate-800/60 font-mono ${
                                  right.type === 'addition' ? 'text-emerald-400/90 font-bold bg-emerald-950/40' : 'text-slate-600'
                                }`}>
                                  {right.lineNum || ''}
                                </span>

                                {/* Right Marker */}
                                <span className={`w-5 py-0.5 text-center select-none text-[11px] shrink-0 ${
                                  right.type === 'addition' ? 'text-emerald-400 font-bold' : 'text-transparent'
                                }`}>
                                  {right.type === 'addition' ? '+' : ' '}
                                </span>

                                {/* Right Content with Word-level Diffs */}
                                <div className="py-0.5 px-2 whitespace-pre font-mono overflow-x-auto flex-1 leading-5">
                                  {right.type === 'empty' ? (
                                    <span>&nbsp;</span>
                                  ) : (
                                    right.parts.map((part, pIdx) => (
                                      <span 
                                        key={pIdx} 
                                        className={part.changed ? 'bg-emerald-500/40 text-emerald-100 rounded-xs px-0.5 font-semibold' : ''}
                                      >
                                        {part.text}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            ) : (
              /* INLINE (UNIFIED) DIFF VIEWER */
              <div className="font-mono text-xs select-text">
                <table className="w-full border-collapse">
                  <tbody>
                    {unifiedRows.map((row, idx) => {
                      if (row.type === 'file_header') {
                        return (
                          <tr key={idx} className="bg-slate-900 text-slate-400 border-b border-slate-800 font-semibold select-none">
                            <td className="w-12 py-1 px-2 text-right select-none text-slate-600 text-[10px]" />
                            <td className="w-12 py-1 px-2 text-right select-none text-slate-600 text-[10px]" />
                            <td className="w-6 py-1 px-2 text-center select-none" />
                            <td className="py-1 px-3 whitespace-pre">{row.content}</td>
                          </tr>
                        );
                      }

                      if (row.type === 'chunk_header') {
                        return (
                          <tr key={idx} className="bg-brand-950/40 text-brand-300 border-y border-brand-500/20 font-semibold select-none">
                            <td className="w-12 py-1 px-2 text-right text-brand-500/60 text-[10px]">...</td>
                            <td className="w-12 py-1 px-2 text-right text-brand-500/60 text-[10px]">...</td>
                            <td className="w-6 py-1 px-2 text-center text-brand-400 font-bold">@</td>
                            <td className="py-1 px-3 whitespace-pre text-[11px] font-bold text-brand-300">{row.content}</td>
                          </tr>
                        );
                      }

                      if (row.type === 'addition') {
                        return (
                          <tr key={idx} className="bg-emerald-950/30 text-emerald-200 hover:bg-emerald-950/50 transition-colors">
                            <td className="w-12 py-0.5 px-2 text-right select-none text-slate-600 text-[10px] border-r border-slate-800/60" />
                            <td className="w-12 py-0.5 px-2 text-right select-none text-emerald-400 font-bold text-[10px] border-r border-slate-800/60 bg-emerald-950/40">
                              {row.newNum}
                            </td>
                            <td className="w-6 py-0.5 px-2 text-center select-none text-emerald-400 font-bold bg-emerald-950/40">
                              +
                            </td>
                            <td className="py-0.5 px-3 whitespace-pre text-emerald-100 bg-emerald-500/10 leading-5">
                              {row.content}
                            </td>
                          </tr>
                        );
                      }

                      if (row.type === 'deletion') {
                        return (
                          <tr key={idx} className="bg-red-950/30 text-red-200 hover:bg-red-950/50 transition-colors">
                            <td className="w-12 py-0.5 px-2 text-right select-none text-red-400 font-bold text-[10px] border-r border-slate-800/60 bg-red-950/40">
                              {row.oldNum}
                            </td>
                            <td className="w-12 py-0.5 px-2 text-right select-none text-slate-600 text-[10px] border-r border-slate-800/60" />
                            <td className="w-6 py-0.5 px-2 text-center select-none text-red-400 font-bold bg-red-950/40">
                              -
                            </td>
                            <td className="py-0.5 px-3 whitespace-pre text-red-100 bg-red-500/10 line-through leading-5">
                              {row.content}
                            </td>
                          </tr>
                        );
                      }

                      // Context line
                      return (
                        <tr key={idx} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                          <td className="w-12 py-0.5 px-2 text-right select-none text-slate-600 text-[10px] border-r border-slate-800/60">
                            {row.oldNum}
                          </td>
                          <td className="w-12 py-0.5 px-2 text-right select-none text-slate-600 text-[10px] border-r border-slate-800/60">
                            {row.newNum}
                          </td>
                          <td className="w-6 py-0.5 px-2 text-center select-none text-slate-600">
                            {' '}
                          </td>
                          <td className="py-0.5 px-3 whitespace-pre leading-5">
                            {row.content}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* CASE 2: JSON Key Delta (ACF Flexible Content Layouts) */}
          {patchType === 'json_key_delta' && (
            <div className="p-6 space-y-4 max-w-4xl mx-auto">
              <div className="p-5 bg-[#0d121f] border border-slate-800 rounded-2xl shadow-card space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/25">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        ACF Flexible Content Layout Manifest Delta
                      </h4>
                      <p className="text-xs text-slate-400">
                        {diffPayload?.delta_type || 'acf_page_builder_layouts'}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-semibold border border-purple-500/25">
                    Delta Sync
                  </span>
                </div>

                {/* Added Layout Keys */}
                {Array.isArray(diffPayload?.added_layout_keys) && diffPayload.added_layout_keys.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider block">
                      Added Layout Keys ({diffPayload.added_layout_keys.length})
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {diffPayload.added_layout_keys.map((key, kIdx) => (
                        <div 
                          key={kIdx}
                          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold shadow-2xs"
                        >
                          <Plus className="w-4 h-4 text-emerald-400" />
                          <span>{key}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Modified Layouts */}
                {diffPayload?.modified_layouts && Object.keys(diffPayload.modified_layouts).length > 0 ? (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <span className="text-xs uppercase font-bold text-slate-400 tracking-wider block">
                      Modified Layouts
                    </span>
                    <pre className="p-4 bg-slate-900 rounded-xl font-mono text-xs overflow-x-auto text-slate-300 border border-slate-800">
                      {JSON.stringify(diffPayload.modified_layouts, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic pt-1">
                    No layout removals or modifications recorded in this delta.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CASE 3: Newly Created File */}
          {patchType === 'file_create' && (
            <div className="p-12 max-w-lg mx-auto text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <FilePlus className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-white">
                  Newly Created Theme File
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  This entire file was created during this deployment batch. No previous version existed on the remote WordPress server.
                </p>
                <div className="pt-2 font-mono text-xs text-brand-300 bg-slate-900/90 py-2 px-3.5 rounded-xl border border-slate-800 truncate inline-block max-w-full">
                  {path}
                </div>
              </div>
              <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Non-destructive rollback will delete this file without modifying other theme files.</span>
              </div>
            </div>
          )}
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-2.5 border-t border-slate-800 bg-[#0d121f] flex items-center justify-between text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-slate-500">Engine:</span>
            <span className="font-semibold text-slate-300">Git-Style Diff & Delta</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">Word-Level Highlight: Active</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold transition-all cursor-pointer shadow-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default FileDiffModal;
