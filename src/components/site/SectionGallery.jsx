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
  Plus, 
  Sparkles,
  Database,
  ExternalLink,
  Loader2,
  FolderOpen
} from 'lucide-react';
import { fetchSiteSections, deleteSiteSection } from '../../services/sectionsApi';
import { SectionCodeModal } from './SectionCodeModal';
import { DeleteSectionModal } from './DeleteSectionModal';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export const SectionGallery = ({ siteId, activeTheme = '' }) => {
  const { showToast } = useAuth();
  const { activeSite } = useSite();

  const [sections, setSections] = useState([]);
  const [theme, setTheme] = useState(activeTheme || '');
  const [isLoading, setIsLoading] = useState(true);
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
      setSections(data?.sections || []);
      setTheme(data?.theme || activeTheme || '');
    } catch (err) {
      console.error('[SectionGallery] Error loading sections:', err);
      setErrorMessage(err.message || 'Failed to load sections from remote theme.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [siteId, activeTheme]);

  useEffect(() => {
    if (siteId) {
      loadSections();
    }
  }, [siteId, loadSections]);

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

      // Optimistically remove deleted section from local state
      setSections((prev) => prev.filter((s) => s.slug !== slug));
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
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-brand-500 transition-colors shadow-xs"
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
        /* Section Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredSections.map((section) => {
            const files = section.files || {};
            const fields = section.fields_summary || [];

            return (
              <div
                key={section.slug}
                className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl shadow-card hover:shadow-elevated transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 space-y-3.5">
                  {/* Card Title & Slug */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight truncate" title={section.name}>
                        {section.name || section.slug}
                      </h4>
                      <code className="text-[10px] text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/15 border border-brand-200/80 dark:border-brand-500/25 px-1.5 py-0.5 rounded font-mono mt-1 inline-block truncate max-w-full">
                        {section.slug}
                      </code>
                    </div>

                    <span className="text-[10px] font-mono font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-dark-border px-2 py-0.5 rounded-full shrink-0">
                      {section.field_count !== undefined ? section.field_count : fields.length} fields
                    </span>
                  </div>

                  {/* File Badges Indicator */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold border ${
                        files.acf_json?.exists
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                          : 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 opacity-60'
                      }`}
                      title={files.acf_json?.exists ? files.acf_json.relative_path : 'Missing ACF JSON'}
                    >
                      JSON
                    </span>

                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold border ${
                        files.template_php?.exists
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                          : 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 opacity-60'
                      }`}
                      title={files.template_php?.exists ? files.template_php.relative_path : 'Missing PHP Template'}
                    >
                      PHP
                    </span>

                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold border ${
                        files.css?.exists
                          ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30'
                          : 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 opacity-60'
                      }`}
                      title={files.css?.exists ? files.css.relative_path : 'Missing Scoped CSS'}
                    >
                      CSS
                    </span>

                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold border ${
                        files.js?.exists
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                          : 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 opacity-60'
                      }`}
                      title={files.js?.exists ? files.js.relative_path : 'No JavaScript File'}
                    >
                      JS
                    </span>
                  </div>

                  {/* ACF Fields Breakdown Pill Preview */}
                  {fields.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-dark-border/60 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1.5">
                        ACF Fields:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {fields.slice(0, 4).map((f, fIdx) => (
                          <span
                            key={f.name || fIdx}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300"
                          >
                            {f.label || f.name} <span className="text-slate-400 text-[9px]">({f.type})</span>
                          </span>
                        ))}
                        {fields.length > 4 && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 text-slate-400 italic">
                            +{fields.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="px-5 py-3 bg-slate-50/70 dark:bg-dark-surface/60 border-t border-slate-100 dark:border-dark-border/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setInspectSection(section)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Inspect Code &rarr;</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeletingSection(section);
                      setDeleteError('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:underline transition-colors cursor-pointer"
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
