import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  RotateCcw, 
  ArrowLeft, 
  Search, 
  RefreshCw, 
  ChevronDown, 
  ChevronUp, 
  Globe, 
  CheckCircle2, 
  History, 
  FileCode, 
  AlertCircle, 
  Folder, 
  Sun, 
  Moon, 
  Check, 
  Copy, 
  Loader2, 
  Lock, 
  FileCheck, 
  User,
  Eye,
  FileDiff,
  Layers,
  FilePlus,
  Plus,
  Minus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { siteService } from '../services/siteService';
import { RollbackConfirmModal } from '../components/site/RollbackConfirmModal';
import { FileDiffModal } from '../components/site/FileDiffModal';

// In-memory session cache for backups across page transitions
const backupsSessionCache = new Map(); // siteId -> { data: Array, timestamp: number }
const BACKUPS_CACHE_TTL = 3 * 60 * 1000; // 3 minutes

export const invalidateBackupsCache = (siteId) => {
  if (siteId) {
    backupsSessionCache.delete(siteId);
  } else {
    backupsSessionCache.clear();
  }
};

export const SiteBackupsPage = () => {
  const { siteId: routeSiteId } = useParams();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { sites, activeSiteId, activeChatId, showToast } = useSite();
  const { user } = useAuth();

  const handleBackToChat = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(activeChatId ? `/chat/${activeChatId}` : '/chat', { replace: true });
    }
  };

  const currentSiteId = routeSiteId || activeSiteId;
  const currentSite = useMemo(() => {
    return sites.find((s) => s.id === currentSiteId) || null;
  }, [sites, currentSiteId]);

  const [rawLogs, setRawLogs] = useState(() => {
    if (!currentSiteId) return [];
    const cached = backupsSessionCache.get(currentSiteId);
    if (cached && (Date.now() - cached.timestamp < BACKUPS_CACHE_TTL)) {
      return cached.data;
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState(() => {
    if (!currentSiteId) return false;
    const cached = backupsSessionCache.get(currentSiteId);
    return !(cached && (Date.now() - cached.timestamp < BACKUPS_CACHE_TTL));
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Selected file for visual diff inspection modal
  const [selectedFileForDiff, setSelectedFileForDiff] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'applied' | 'rolled_back'

  // Expanded Batch Accordion State
  const [expandedBatchIds, setExpandedBatchIds] = useState(new Set());

  // Rollback Action State
  const [batchToRollback, setBatchToRollback] = useState(null);
  const [isRollingBack, setIsRollingBack] = useState(false);
  const [rollbackError, setRollbackError] = useState('');

  // Copied Job ID Feedback
  const [copiedJobId, setCopiedJobId] = useState(null);

  // Helper to format section slugs into clean titles
  const formatSectionTitle = (slug) => {
    if (!slug) return 'Section Deployment';
    const clean = slug
      .replace(/^page-builder-/, '')
      .replace(/^group_/, '')
      .replace(/[-_]+/g, ' ')
      .trim();

    const words = clean.split(' ').filter(Boolean);
    if (words.length === 0) return 'Section Deployment';

    return words
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ') + ' Section';
  };

  // Helper to determine the section title for a deployment batch
  const extractBatchTitle = (files = [], jobId = '', directTitle = '') => {
    // If directTitle is provided and NOT a generic placeholder, use it directly
    const isGeneric = !directTitle || [
      'section deployment batch',
      'section deployment',
      'theme section deployment',
      'deployment batch',
      'deployment',
      'backup batch',
      'unknown_batch',
      'backup'
    ].includes(directTitle.toLowerCase().trim());

    if (directTitle && !isGeneric) {
      return directTitle;
    }

    const fileList = Array.isArray(files) ? files : [];

    // Helper to get normalized path string from a file entry
    const getPath = (f) =>
      (f.relativePath || f.relative_path || f.remotePath || f.remote_path || f.filePath || f.file_path || f.path || '').toLowerCase();

    // Pattern 1: template-parts/page-builder-{section}.php or page-builder-{section}.php
    for (const f of fileList) {
      const p = getPath(f);
      const pbMatch = p.match(/page-builder-([a-z0-9_-]+)\.php$/i);
      if (pbMatch && pbMatch[1]) {
        return formatSectionTitle(pbMatch[1]);
      }
    }

    // Pattern 2: template-parts/(sections/)?{section}.php (excluding WordPress core theme template files)
    for (const f of fileList) {
      const p = getPath(f);
      const sectionMatch = p.match(/(?:template-parts\/|sections\/)([a-z0-9_-]+)\.php$/i);
      if (sectionMatch && sectionMatch[1]) {
        const slug = sectionMatch[1];
        if (!['header', 'footer', 'index', 'functions', 'page-builder', 'sidebar', 'single', 'archive', 'page'].includes(slug)) {
          return formatSectionTitle(slug);
        }
      }
    }

    // Pattern 3: acf-json/group_{section}.json (ignore group_page_builder.json or group_theme_settings.json)
    for (const f of fileList) {
      const p = getPath(f);
      const acfMatch = p.match(/group_([a-z0-9_-]+)\.json$/i);
      if (acfMatch && acfMatch[1] && !['page_builder', 'pagebuilder', 'theme_settings', 'general'].includes(acfMatch[1])) {
        return formatSectionTitle(acfMatch[1]);
      }
    }

    // Pattern 4: assets/(css|js)/{section}.(css|js)
    for (const f of fileList) {
      const p = getPath(f);
      const assetMatch = p.match(/assets\/(?:css|js)\/([a-z0-9_-]+)\.(?:css|js)$/i);
      if (assetMatch && assetMatch[1] && !['main', 'style', 'global', 'theme', 'vendor', 'app'].includes(assetMatch[1])) {
        return formatSectionTitle(assetMatch[1]);
      }
    }

    // Pattern 5: blocks/{section}.php or components/{section}.php
    for (const f of fileList) {
      const p = getPath(f);
      const compMatch = p.match(/(?:blocks|components)\/([a-z0-9_-]+)\.php$/i);
      if (compMatch && compMatch[1]) {
        return formatSectionTitle(compMatch[1]);
      }
    }

    // Pattern 6: Check if jobId contains section deletion or init hints
    if (jobId && typeof jobId === 'string') {
      const delMatch = jobId.match(/_del_([a-zA-Z0-9_-]+?)(?:_\d+|$)/i);
      if (delMatch && delMatch[1]) {
        return formatSectionTitle(delMatch[1]);
      }
      if (jobId.toLowerCase().includes('themeinit') || jobId.toLowerCase().includes('init')) {
        return 'Theme Initialization Batch';
      }
      const deployMatch = jobId.match(/(?:deploy|job)_([a-zA-Z0-9_-]+?)(?:_\d+|$)/i);
      if (deployMatch && deployMatch[1] && !['batch', 'section', 'theme'].includes(deployMatch[1])) {
        return formatSectionTitle(deployMatch[1]);
      }
    }

    // Pattern 7: Specific single file fallback
    if (fileList.length === 1) {
      const firstPath = getPath(fileList[0]);
      const fileName = firstPath.split('/').pop();
      if (fileName) {
        return `Update ${fileName}`;
      }
    }

    // Fallback: If multiple files exist but no section pattern matched
    if (fileList.length > 0) {
      return `${fileList.length} Theme Files Deployment`;
    }

    return 'Theme Section Deployment';
  };

  // Group flat logs into structured batches
  const batches = useMemo(() => {
    if (!Array.isArray(rawLogs) || rawLogs.length === 0) return [];

    const groupsMap = {};

    rawLogs.forEach((log) => {
      const jobId = log.job_id || 'unknown_batch';
      if (!groupsMap[jobId]) {
        groupsMap[jobId] = {
          jobId,
          siteId: log.site_id,
          userId: log.user_id || log.userId || null,
          userName: log.user_name || log.userName || null,
          userEmail: log.user_email || log.userEmail || null,
          title: log.title || log.section_name || null,
          createdAt: log.created_at,
          rolledBackAt: log.rolled_back_at,
          status: log.status || 'applied',
          files: []
        };
      } else {
        if (!groupsMap[jobId].userName && (log.user_name || log.userName)) {
          groupsMap[jobId].userName = log.user_name || log.userName;
        }
        if (!groupsMap[jobId].userEmail && (log.user_email || log.userEmail)) {
          groupsMap[jobId].userEmail = log.user_email || log.userEmail;
        }
        if (!groupsMap[jobId].userId && (log.user_id || log.userId)) {
          groupsMap[jobId].userId = log.user_id || log.userId;
        }
      }

      groupsMap[jobId].files.push({
        id: log.id,
        relativePath: log.relative_path,
        remotePath: log.remote_path,
        filePath: log.file_path || log.filePath || log.path || null,
        patchType: log.patch_type || (log.change_type === 'created' ? 'file_create' : 'text_unified_diff'),
        diff: log.diff ?? null,
        linesAdded: typeof log.lines_added === 'number' ? log.lines_added : 0,
        linesRemoved: typeof log.lines_removed === 'number' ? log.lines_removed : 0,
        changeType: log.change_type || (log.tag ? log.tag.toLowerCase() : null),
        tag: log.tag || null,
        status: log.status,
        createdAt: log.created_at,
        rolledBackAt: log.rolled_back_at
      });

      // If any file in this batch is applied, mark the batch as applied
      if (log.status === 'applied') {
        groupsMap[jobId].status = 'applied';
      }
    });

    return Object.values(groupsMap)
      .map((batch) => {
        const totalLinesAdded = batch.files.reduce((sum, f) => sum + (f.linesAdded || 0), 0);
        const totalLinesRemoved = batch.files.reduce((sum, f) => sum + (f.linesRemoved || 0), 0);
        const hasDeletedFile = Boolean(
          (batch.jobId && batch.jobId.includes('_del_')) ||
          batch.files.some((f) => (f.changeType || f.change_type) === 'deleted' || f.tag === 'Deleted')
        );
        return {
          ...batch,
          totalLinesAdded,
          totalLinesRemoved,
          hasDeletedFile,
          title: extractBatchTitle(batch.files, batch.jobId, batch.title)
        };
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [rawLogs]);

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      // Status filter
      if (statusFilter !== 'all' && batch.status !== statusFilter) {
        return false;
      }

      // Search query filter (matches Job ID, Section title, User name, User email, or file paths)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesJobId = batch.jobId.toLowerCase().includes(q);
        const matchesTitle = batch.title ? batch.title.toLowerCase().includes(q) : false;
        const matchesUser =
          (batch.userName && batch.userName.toLowerCase().includes(q)) ||
          (batch.userEmail && batch.userEmail.toLowerCase().includes(q));
        const matchesFile = batch.files.some(
          (f) =>
            (f.relativePath && f.relativePath.toLowerCase().includes(q)) ||
            (f.remotePath && f.remotePath.toLowerCase().includes(q)) ||
            (f.changeType && f.changeType.toLowerCase().includes(q)) ||
            (f.tag && f.tag.toLowerCase().includes(q))
        );
        const matchesDeleted = (q.includes('del') || q.includes('deleted')) && Boolean(batch.hasDeletedFile);
        if (!matchesJobId && !matchesTitle && !matchesUser && !matchesFile && !matchesDeleted) return false;
      }

      return true;
    });
  }, [batches, statusFilter, searchQuery]);

  // Fetch Backups from API
  const fetchBackups = useCallback(async (siteId, isManualRefresh = false) => {
    if (!siteId) return;

    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError('');

    try {
      const data = await siteService.getSiteBackups(siteId, { limit: 50 });
      const logs = Array.isArray(data) ? data : [];
      setRawLogs(logs);
      backupsSessionCache.set(siteId, { data: logs, timestamp: Date.now() });
    } catch (err) {
      console.error('Error fetching backups:', err);
      setError(err.message || 'Failed to load theme version history.');
      if (showToast) {
        showToast(err.message || 'Failed to load backup logs', 'error');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!currentSiteId) {
      setIsLoading(false);
      return;
    }

    const cached = backupsSessionCache.get(currentSiteId);
    const isValid = cached && (Date.now() - cached.timestamp < BACKUPS_CACHE_TTL);

    if (isValid) {
      setRawLogs(cached.data);
      setIsLoading(false);
      // Silently revalidate in background without blocking UI with spinner
      fetchBackups(currentSiteId, true);
    } else {
      fetchBackups(currentSiteId, false);
    }
  }, [currentSiteId, fetchBackups]);

  // Toggle single batch expansion
  const toggleBatchExpand = (jobId) => {
    setExpandedBatchIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  };

  // Expand or Collapse All
  const toggleExpandAll = () => {
    if (expandedBatchIds.size === filteredBatches.length) {
      setExpandedBatchIds(new Set());
    } else {
      setExpandedBatchIds(new Set(filteredBatches.map((b) => b.jobId)));
    }
  };

  // Copy Job ID
  const handleCopyJobId = (jobId, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(jobId);
    setCopiedJobId(jobId);
    setTimeout(() => setCopiedJobId(null), 2000);
  };

  // Handle Rollback Confirmation
  const handleConfirmRollback = async () => {
    if (!batchToRollback || !currentSiteId) return;

    setIsRollingBack(true);
    setRollbackError('');

    try {
      const res = await siteService.rollbackBackupBatch(currentSiteId, batchToRollback.jobId);
      
      if (showToast) {
        showToast(
          res.message || `Rollback completed for batch ${batchToRollback.jobId}!`,
          'success'
        );
      }

      setBatchToRollback(null);
      backupsSessionCache.delete(currentSiteId);
      // Refresh backup list
      await fetchBackups(currentSiteId, true);
    } catch (err) {
      console.error('Rollback error:', err);
      const isForbidden =
        err.message?.includes('initiated') ||
        err.message?.includes('403') ||
        err.message?.includes('Forbidden') ||
        err.message?.includes('permission');
      const friendlyMessage = isForbidden
        ? 'You can only revert changes you created.'
        : (err.message || 'Rollback failed. Check server connection.');

      setRollbackError(friendlyMessage);
      if (showToast) {
        showToast(friendlyMessage, 'error');
      }
    } finally {
      setIsRollingBack(false);
    }
  };

  // Format Date Helper in IST (Asia/Kolkata) -> "26 Aug 2026, 10:21 AM"
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      let normalizedStr = dateStr;
      if (typeof dateStr === 'string') {
        const trimmed = dateStr.trim();
        // If ISO string without explicit timezone offset (e.g. 2026-08-26T04:51:22), treat as UTC
        if (trimmed.includes('T') && !trimmed.endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(trimmed)) {
          normalizedStr = `${trimmed}Z`;
        }
      }

      const date = new Date(normalizedStr);
      if (isNaN(date.getTime())) return dateStr;

      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(date);

      return formatted.replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100">
      
      {/* Top Navbar / Header */}
      <header className="h-16 bg-white dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-subtle z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToChat}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white border border-slate-200 dark:border-dark-border text-xs font-semibold transition-all group shadow-xs cursor-pointer"
            title="Return to AI Chat"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Chat</span>
          </button>

          <div className="h-4 w-px bg-slate-200 dark:border-dark-border hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-lg">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Theme Version History & Safety Backups
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Audit deployment batches and restore pre-generation theme versions in 1 click
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-4">
        
        {/* Compact Site Identity & Stats Banner */}
        {currentSite ? (
          <div className="px-4 py-2.5 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-lg shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <h2 className="font-bold text-slate-900 dark:text-white truncate text-xs sm:text-sm">
                  {currentSite.name || currentSite.siteLabel || 'WordPress Site'}
                </h2>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  currentSite.connection_status === 'disconnected'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25'
                }`}>
                  {currentSite.connection_status === 'disconnected' ? 'Disconnected' : 'Connected'}
                </span>
                <span className="text-slate-400 dark:text-slate-500 text-[11px] font-mono hidden md:inline">
                  • Theme: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{currentSite.target_theme || currentSite.active_theme || 'Active Theme'}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="px-2.5 py-1 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white font-bold">{batches.length}</strong> {batches.length === 1 ? 'batch' : 'batches'}
              </span>
              <span className="px-2.5 py-1 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-lg text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white font-bold">{rawLogs.length}</strong> {rawLogs.length === 1 ? 'file' : 'files'}
              </span>
            </div>
          </div>
        ) : (
          !isLoading && (
            <div className="p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>No active site selected. Please choose a site to view its version history.</span>
              </div>
              <button
                onClick={() => navigate('/sites')}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold"
              >
                Go to Sites
              </button>
            </div>
          )
        )}

        {/* Controls Bar: Search, Status Filter, Refresh */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-dark-surface p-3.5 border border-slate-200 dark:border-dark-border rounded-2xl shadow-subtle">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by file name or Job ID..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter & Actions */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-hidden focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="all">Filter: All Statuses</option>
              <option value="applied">Active on Server</option>
              <option value="rolled_back">Rolled Back</option>
            </select>

            {filteredBatches.length > 0 && (
              <button
                onClick={toggleExpandAll}
                className="px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 transition-all cursor-pointer whitespace-nowrap"
              >
                {expandedBatchIds.size === filteredBatches.length ? 'Collapse All' : 'Expand All'}
              </button>
            )}

            <button
              onClick={() => fetchBackups(currentSiteId, true)}
              disabled={isRefreshing || isLoading || !currentSiteId}
              className="p-2 bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer"
              title="Refresh version logs"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-600' : ''}`} />
            </button>
          </div>

        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl text-xs text-red-700 dark:text-red-400 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Unable to fetch deployment history</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Expandable Deployment Batches Table Card */}
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-subtle overflow-hidden">
          
          {/* Table Header */}
          <div className="px-6 py-3.5 border-b border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-card/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Deployment Batches ({filteredBatches.length})
              </span>
            </div>
            {filteredBatches.length !== batches.length && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Filtered from {batches.length} total
              </span>
            )}
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Loading theme version history...
              </p>
            </div>
          ) : filteredBatches.length === 0 ? (
            /* Empty State */
            <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
              <div className="p-4 bg-slate-100 dark:bg-dark-card text-slate-400 rounded-2xl">
                <History className="w-8 h-8" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {searchQuery || statusFilter !== 'all'
                    ? 'No matching deployment batches found'
                    : 'No deployment history recorded yet'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {searchQuery || statusFilter !== 'all'
                    ? 'Try adjusting your search terms or filters.'
                    : 'When you generate and deploy WordPress sections, automated safety backups and version logs will be listed here.'}
                </p>
              </div>
              {(searchQuery || statusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 text-brand-700 dark:text-brand-300 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            /* Batches Table List */
            <div className="divide-y divide-slate-200 dark:divide-dark-border">
              {filteredBatches.map((batch) => {
                const isExpanded = expandedBatchIds.has(batch.jobId);
                const isApplied = batch.status === 'applied';
                const isCopied = copiedJobId === batch.jobId;
                const currentUserId = user?.id || user?._id;
                const isInitiator = !batch.userId || (currentUserId && String(batch.userId) === String(currentUserId));

                return (
                  <div key={batch.jobId} className="transition-colors hover:bg-slate-50/50 dark:hover:bg-dark-card/20">
                    
                    {/* Primary Batch Row */}
                    <div className="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      
                      {/* Left: Batch Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {batch.title || 'Theme Section Deployment'}
                          </span>

                          {/* Deleted Section Badge */}
                          {batch.hasDeletedFile && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
                              [Deleted]
                            </span>
                          )}
                            
                          {/* Job ID Tag */}
                          <button
                            onClick={(e) => handleCopyJobId(batch.jobId, e)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-[10px] font-mono text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-300 transition-colors cursor-pointer max-w-full"
                            title="Click to copy Job ID"
                          >
                            <span className="truncate max-w-[130px] sm:max-w-[180px] md:max-w-xs">{batch.jobId}</span>
                            {isCopied ? (
                              <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-60 shrink-0" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex-wrap">
                          {/* User Attribution Badge */}
                          <div
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-dark-card border border-slate-200/80 dark:border-dark-border/80 text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-full"
                            title={batch.userEmail ? `Initiated by ${batch.userName || 'User'} (${batch.userEmail})` : `Initiated by ${batch.userName || 'System Setup'}`}
                          >
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="font-semibold truncate max-w-[120px] sm:max-w-none">{batch.userName || 'System Setup'}</span>
                            {batch.userEmail && (
                              <span className="text-slate-400 dark:text-slate-500 font-mono text-[10px] hidden sm:inline truncate max-w-[160px] md:max-w-none">
                                ({batch.userEmail})
                              </span>
                            )}
                          </div>

                          <span>Deployed: {formatDate(batch.createdAt)}</span>
                          {batch.rolledBackAt && (
                            <span>• Reverted: {formatDate(batch.rolledBackAt)}</span>
                          )}
                        </div>
                      </div>

                      {/* Right: File Count Toggle & Action Buttons */}
                      <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-dark-border/60">
                        
                        {/* Files Count & Toggle Button */}
                        <button
                          onClick={() => toggleBatchExpand(batch.jobId)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            isExpanded
                              ? 'bg-brand-50 border-brand-300 text-brand-700 dark:bg-brand-500/15 dark:border-brand-500/30 dark:text-brand-300'
                              : 'bg-white hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <FileCode className="w-3.5 h-3.5" />
                          <span>{batch.files.length} {batch.files.length === 1 ? 'file' : 'files'}</span>

                          {/* GitHub-style total changes in batch */}
                          {(batch.totalLinesAdded > 0 || batch.totalLinesRemoved > 0) && (
                            <div className="flex items-center gap-1 font-mono text-[10px] ml-1">
                              {batch.totalLinesAdded > 0 && (
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  +{batch.totalLinesAdded}
                                </span>
                              )}
                              {batch.totalLinesRemoved > 0 && (
                                <span className="text-red-600 dark:text-red-400 font-bold">
                                  -{batch.totalLinesRemoved}
                                </span>
                              )}
                            </div>
                          )}

                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Rollback Action Button */}
                        {isApplied ? (
                          isInitiator ? (
                            <button
                              onClick={() => {
                                setBatchToRollback(batch);
                                setRollbackError('');
                              }}
                              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/30 text-xs font-semibold transition-all shadow-xs cursor-pointer hover:scale-102 active:scale-98"
                              title="Revert all file changes in this batch"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Rollback Version</span>
                            </button>
                          ) : (
                            <button
                              disabled
                              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-dark-card text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-dark-border text-xs font-semibold cursor-not-allowed opacity-75"
                              title={`You can only roll back changes that you initiated (Created by ${batch.userName || 'another team member'})`}
                            >
                              <Lock className="w-3.5 h-3.5 text-slate-400" />
                              <span>Rollback Version</span>
                            </button>
                          )
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium px-2 py-1">
                            (Reverted)
                          </span>
                        )}

                      </div>

                    </div>

                    {/* Expanded Sub-Table: Files inside Batch */}
                    {isExpanded && (
                      <div className="bg-slate-50/90 dark:bg-dark-bg/60 border-t border-slate-200 dark:border-dark-border px-4 sm:px-6 py-4 animate-in fade-in duration-150">
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                            Files in this deployment batch:
                          </span>

                          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl overflow-x-auto shadow-2xs">
                            <table className="w-full text-left text-xs border-collapse min-w-[520px] sm:min-w-full">
                              <thead>
                                <tr className="border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-card/50 text-[10px] uppercase font-bold text-slate-400">
                                  <th className="py-2.5 px-3 w-28">Change Type</th>
                                  <th className="py-2.5 px-3">Relative Theme Path & Line Stats</th>
                                  <th className="py-2.5 px-3 w-44 sm:w-56 text-right">Changes & Diff</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-dark-border/60 font-mono">
                                {batch.files.map((file, fIdx) => {
                                  const isDeleted = (file.changeType || file.change_type) === 'deleted' || file.tag === 'Deleted';
                                  const isCreated = !isDeleted && ((file.changeType || file.change_type) === 'created' || file.tag === 'Created');
                                  const path = file.relativePath || file.relative_path || file.remotePath || 'file';

                                  return (
                                    <tr key={fIdx} className={`hover:bg-slate-50/50 dark:hover:bg-dark-card/30 transition-colors ${isDeleted ? 'hover:bg-rose-50/30 dark:hover:bg-rose-950/10' : ''}`}>
                                      {/* Change Type Badge */}
                                      <td className="py-2.5 px-3">
                                        {isDeleted ? (
                                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] uppercase font-bold bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-900/50">
                                            [DELETED]
                                          </span>
                                        ) : isCreated ? (
                                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] uppercase font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                                            [CREATED]
                                          </span>
                                        ) : (
                                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] uppercase font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20">
                                            [MODIFIED]
                                          </span>
                                        )}
                                      </td>

                                      {/* Relative Path & GitHub-Style Line Change Badges */}
                                      <td className="py-2.5 px-3">
                                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                                          <span className={`text-[11px] font-mono truncate max-w-[180px] sm:max-w-sm md:max-w-md ${
                                            isDeleted 
                                              ? 'text-rose-600 dark:text-rose-400 line-through opacity-80' 
                                              : 'text-slate-800 dark:text-slate-200'
                                          }`} title={path}>
                                            {path}
                                          </span>
                                          {(file.linesAdded > 0 || file.linesRemoved > 0) && (
                                            <div className="flex items-center gap-1 font-mono text-[10px] font-bold shrink-0">
                                              {file.linesAdded > 0 && (
                                                <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                                                  +{file.linesAdded}
                                                </span>
                                              )}
                                              {file.linesRemoved > 0 && (
                                                <span className={`px-1.5 py-0.2 rounded border ${
                                                  isDeleted 
                                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-900/40' 
                                                    : 'bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300 border-red-200 dark:border-red-500/30'
                                                }`}>
                                                  -{file.linesRemoved}
                                                </span>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      </td>

                                      {/* Changes & Visual Diff Actions */}
                                      <td className="py-2.5 px-3 text-right">
                                        {file.patchType === 'text_unified_diff' ? (
                                          <button
                                            type="button"
                                            onClick={() => setSelectedFileForDiff({ ...file, jobId: batch.jobId })}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-500/15 dark:hover:bg-brand-500/25 border border-brand-200 dark:border-brand-500/30 text-brand-700 dark:text-brand-300 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102"
                                            title="Inspect visual unified diff"
                                          >
                                            <FileDiff className="w-3 h-3" />
                                            <span>View Diff</span>
                                          </button>
                                        ) : file.patchType === 'json_key_delta' ? (
                                          <button
                                            type="button"
                                            onClick={() => setSelectedFileForDiff({ ...file, jobId: batch.jobId })}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-500/15 dark:hover:bg-purple-500/25 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102"
                                            title="Inspect JSON key delta"
                                          >
                                            <Layers className="w-3 h-3" />
                                            <span>Key Delta</span>
                                          </button>
                                        ) : isDeleted ? (
                                          <button
                                            type="button"
                                            onClick={() => setSelectedFileForDiff({ ...file, jobId: batch.jobId })}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-102"
                                            title="Inspect deleted file details & diff"
                                          >
                                            <FileDiff className="w-3 h-3" />
                                            <span>View Diff</span>
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => setSelectedFileForDiff({ ...file, jobId: batch.jobId })}
                                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 text-[10px] font-medium transition-all cursor-pointer"
                                            title="View created file details"
                                          >
                                            <FilePlus className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                            <span>New File</span>
                                          </button>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

      {/* Rollback Confirmation Modal */}
      <RollbackConfirmModal
        isOpen={Boolean(batchToRollback)}
        onClose={() => {
          if (!isRollingBack) {
            setBatchToRollback(null);
            setRollbackError('');
          }
        }}
        onConfirm={handleConfirmRollback}
        batch={batchToRollback}
        isLoading={isRollingBack}
        error={rollbackError}
      />

      {/* Visual Diff & Delta Modal */}
      <FileDiffModal
        isOpen={Boolean(selectedFileForDiff)}
        onClose={() => setSelectedFileForDiff(null)}
        file={selectedFileForDiff}
        jobId={selectedFileForDiff?.jobId}
        siteId={currentSiteId}
      />

    </div>
  );
};
