import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Layers, 
  Search, 
  RefreshCw, 
  Trash2, 
  Code2, 
  FileCode, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  LayoutTemplate
} from 'lucide-react';
import { fetchSiteSections, deleteSiteSection } from '../../services/sectionsApi';
import { SectionCodeModal } from './SectionCodeModal';
import { DeleteSectionModal } from './DeleteSectionModal';
import { FilePath } from '../common/FilePath';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

// In-memory session cache for sections across page transitions
const sectionsSessionCache = new Map(); // `${siteId}_${activeTheme}` -> { sections: Array, theme: string, timestamp: number }
const SECTIONS_CACHE_TTL = 3 * 60 * 1000; // 3 minutes

export const invalidateSectionsCache = (siteId) => {
  if (siteId) {
    for (const key of sectionsSessionCache.keys()) {
      if (key.startsWith(`${siteId}_`)) {
        sectionsSessionCache.delete(key);
      }
    }
  } else {
    sectionsSessionCache.clear();
  }
};

export const SectionGallery = ({ siteId, activeTheme = '' }) => {
  const { showToast } = useAuth();
  const { activeSite } = useSite();

  const cacheKey = siteId ? `${siteId}_${activeTheme}` : null;
  const initialCached = cacheKey ? sectionsSessionCache.get(cacheKey) : null;
  const hasValidCache = initialCached && (Date.now() - initialCached.timestamp < SECTIONS_CACHE_TTL);

  const [sections, setSections] = useState(() => (hasValidCache ? initialCached.sections : []));
  const [theme, setTheme] = useState(() => (hasValidCache ? initialCached.theme : (activeTheme || '')));
  const [isLoading, setIsLoading] = useState(() => !hasValidCache);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [inspectSection, setInspectSection] = useState(null);
  const [deletingSection, setDeletingSection] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadSections = useCallback(async (isSilent = false) => {
    if (!siteId) return;

    if (isSilent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);

    try {
      // Pass includeContent=true so code inspector opens instantly without secondary fetches
      const data = await fetchSiteSections(siteId, { includeContent: true });
      const loadedSections = data?.sections || [];
      const loadedTheme = data?.theme || activeTheme || '';
      setSections(loadedSections);
      setTheme(loadedTheme);
      if (cacheKey) {
        sectionsSessionCache.set(cacheKey, {
          sections: loadedSections,
          theme: loadedTheme,
          timestamp: Date.now()
        });
      }
    } catch (err) {
      console.error('[SectionGallery] Error loading sections:', err);
      setErrorMessage(err.message || 'Failed to load sections from remote theme.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [siteId, activeTheme, cacheKey]);

  useEffect(() => {
    if (!siteId) {
      setIsLoading(false);
      return;
    }

    const currentKey = `${siteId}_${activeTheme}`;
    const cached = sectionsSessionCache.get(currentKey);
    const isValid = cached && (Date.now() - cached.timestamp < SECTIONS_CACHE_TTL);

    if (isValid) {
      setSections(cached.sections);
      setTheme(cached.theme);
      setIsLoading(false);
      // Silently revalidate in background without blocking UI
      loadSections(true);
    } else {
      loadSections(false);
    }
  }, [siteId, activeTheme, loadSections]);

  const handleConfirmDelete = async (slug, backup) => {
    if (!siteId || !slug) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      const res = await deleteSiteSection(siteId, slug, { backup });
      
      const backupText = res.backup_job_id ? ` (Backup Job: ${res.backup_job_id})` : '';
      if (showToast) {
        showToast(`Section '${slug}' deleted successfully.${backupText}`, 'success');
      }

      // Optimistically remove deleted section from local state and cache
      setSections((prev) => prev.filter((s) => s.slug !== slug));
      if (cacheKey) {
        const cached = sectionsSessionCache.get(cacheKey);
        if (cached) {
          sectionsSessionCache.set(cacheKey, {
            ...cached,
            sections: cached.sections.filter((s) => s.slug !== slug),
            timestamp: Date.now()
          });
        }
      }
      setDeletingSection(null);
    } catch (err) {
      console.error('[SectionGallery] Delete error:', err);
      const friendlyErr = err.message || 'Failed to delete section from remote theme.';
      setDeleteError(friendlyErr);
      if (showToast) {
        showToast(friendlyErr, 'error');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter sections by search query (name, slug, or fields)
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sections;
    const q = searchQuery.toLowerCase().trim();

    return sections.filter((s) => {
      const matchesName = s.name && s.name.toLowerCase().includes(q);
      const matchesSlug = s.slug && s.slug.toLowerCase().includes(q);
      const matchesField = Array.isArray(s.fields_summary) && s.fields_summary.some(
        (f) => (f.name && f.name.toLowerCase().includes(q)) || (f.label && f.label.toLowerCase().includes(q))
      );
      return matchesName || matchesSlug || matchesField;
    });
  }, [sections, searchQuery]);

  if (isLoading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-400 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl shadow-card">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600 dark:text-brand-400" />
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Scanning installed page builder sections...
        </p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>Error loading theme sections</span>
        </div>
        <p className="text-xs text-red-600 dark:text-red-300 leading-relaxed">{errorMessage}</p>
        <button
          type="button"
          onClick={() => loadSections()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Gallery Header Bar */}
      <div className="p-4 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
              Installed Page Builder Sections
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30">
              {sections.length} {sections.length === 1 ? 'section' : 'sections'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Target Theme: <span className="font-semibold font-mono text-slate-700 dark:text-slate-300">{theme || 'Active Theme'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sections or fields..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => loadSections(true)}
            disabled={isRefreshing}
            className="p-2 bg-white hover:bg-slate-100 dark:bg-dark-bg dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all disabled:opacity-50 cursor-pointer shadow-xs shrink-0"
            title="Refresh installed sections"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {sections.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-slate-300 dark:border-dark-border rounded-2xl bg-white dark:bg-dark-card/50 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center mx-auto border border-brand-200 dark:border-brand-500/20">
            <Layers className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">No custom sections found</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              No modular Page Builder sections have been deployed to theme <code className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{theme || 'active theme'}</code> yet.
            </p>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Generate your first section via the AI Chat assistant by describing a section or uploading a screenshot mockup.
          </p>
        </div>
      ) : filteredSections.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            No sections match "{searchQuery}"
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline"
          >
            Reset Search
          </button>
        </div>
      ) : (
        /* Section Horizontal File-Manager Tiles */
        <div className="space-y-2.5">
          {filteredSections.map((section) => {
            const fields = section.fields_summary || [];
            const fieldCount = section.field_count !== undefined ? section.field_count : fields.length;

            return (
              <div
                key={section.slug}
                role="button"
                tabIndex={0}
                aria-label={`Inspect section: ${section.name || section.slug}`}
                onClick={() => setInspectSection(section)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setInspectSection(section);
                  }
                }}
                className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-brand-300 dark:hover:border-brand-500/40 rounded-xl p-3.5 sm:p-4 shadow-subtle hover:shadow-card transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {/* Left: Section Identity & Path Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-500/20 flex items-center justify-center shrink-0 group-hover:bg-brand-100 dark:group-hover:bg-brand-500/20 transition-colors">
                    <LayoutTemplate className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight truncate" title={section.name}>
                        {section.name || section.slug}
                      </h4>
                      <code className="text-[11px] font-mono text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/15 border border-brand-200/80 dark:border-brand-500/25 px-1.5 py-0.5 rounded">
                        {section.slug}
                      </code>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {fieldCount} {fieldCount === 1 ? 'ACF field' : 'ACF fields'}
                      </span>
                      <span>•</span>
                      <FilePath 
                        path={`template-parts/page-builder-${section.slug}.php`}
                        maxWidth="max-w-xs sm:max-w-md"
                        dirClassName="text-slate-400 dark:text-slate-500"
                        fileNameClassName="text-slate-600 dark:text-slate-300 font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: High-Focus Action Buttons */}
                <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-dark-border/60 justify-end">
                  {/* Primary Action: Inspect Code */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectSection(section);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs hover:shadow-subtle transition-all cursor-pointer shrink-0"
                    title="Inspect 4-file code bundle"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Inspect Code</span>
                  </button>

                  {/* Danger Action: Delete */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingSection(section);
                      setDeleteError('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 bg-red-50/60 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 border border-red-200/80 dark:border-red-500/30 transition-all cursor-pointer shrink-0"
                    title="Delete section from theme"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Code Inspector Modal */}
      {inspectSection && (
        <SectionCodeModal
          section={inspectSection}
          onClose={() => setInspectSection(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingSection && (
        <DeleteSectionModal
          isOpen={Boolean(deletingSection)}
          section={deletingSection}
          onClose={() => {
            if (!isDeleting) setDeletingSection(null);
          }}
          onConfirm={handleConfirmDelete}
          isLoading={isDeleting}
          error={deleteError}
        />
      )}
    </div>
  );
};

export default SectionGallery;
