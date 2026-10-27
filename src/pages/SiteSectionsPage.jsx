import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Layers, 
  Globe, 
  ArrowLeft, 
  Shield, 
  Server, 
  AlertCircle, 
  Plus, 
  ChevronDown 
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SectionGallery } from '../components/site/SectionGallery';

export const SiteSectionsPage = () => {
  const { siteId: routeSiteId } = useParams();
  const navigate = useNavigate();
  const { sites, activeSiteId, activeChatId, selectSite, setIsAddSiteModalOpen } = useSite();

  const handleBackToChat = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(activeChatId ? `/chat/${activeChatId}` : '/chat', { replace: true });
    }
  };

  const currentSiteId = routeSiteId || activeSiteId || (sites.length > 0 ? sites[0].id : null);
  const currentSite = useMemo(() => {
    return sites.find((s) => s.id === currentSiteId) || sites[0] || null;
  }, [sites, currentSiteId]);

  const handleSwitchSite = (e) => {
    const newId = e.target.value;
    if (newId) {
      selectSite(newId);
      navigate(`/sites/${newId}/sections`, { replace: true });
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-150">
      {/* Top Bar Header */}
      <header className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface flex items-center justify-between shrink-0 shadow-subtle z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackToChat}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white border border-slate-200 dark:border-dark-border text-xs font-semibold transition-all group shadow-xs cursor-pointer"
            title="Return to AI Chat"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Chat</span>
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-dark-border mx-1 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl border border-brand-200 dark:border-brand-500/20 shadow-xs">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Installed Theme Sections
              </h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Browse, inspect code, and manage modular WordPress theme components
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {sites.length > 1 && (
            <div className="relative">
              <select
                value={currentSite?.id || ''}
                onChange={handleSwitchSite}
                aria-label="Select WordPress site"
                className="appearance-none bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-800 dark:text-slate-200 pl-3 pr-8 py-1.5 rounded-xl outline-none focus:border-brand-500 cursor-pointer shadow-xs"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name || s.siteLabel || s.host}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          )}

          <button
            onClick={() => setIsAddSiteModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Site</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {currentSite ? (
          <>
            {/* Site Identity Card Banner */}
            <div className="p-4 sm:p-5 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className={`p-3 rounded-2xl border ${
                  currentSite.connection_status === 'disconnected'
                    ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                    : 'bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/20'
                }`}>
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {currentSite.name || currentSite.siteLabel || 'WordPress Site'}
                    </h2>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      currentSite.connection_status === 'disconnected'
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25'
                    }`}>
                      {currentSite.connection_status === 'disconnected' ? 'Disconnected' : 'Connected'}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                    {currentSite.host}:{currentSite.port || 22} • Theme:{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {currentSite.target_theme || currentSite.active_theme || 'Active Theme'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Quick Navigation to Server Config and Backups */}
              <div className="flex items-center gap-2.5 self-end sm:self-center">
                <button
                  onClick={() => navigate(`/sites/${currentSite.id}`)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer shadow-xs"
                  title="Configure server credentials and paths"
                >
                  <Server className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  <span>Server Settings</span>
                </button>

                <button
                  onClick={() => navigate(`/sites/${currentSite.id}/backups`)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer shadow-xs"
                  title="View safety backups & rollback versions"
                >
                  <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Backups</span>
                </button>
              </div>
            </div>

            {/* Embedded Gallery Component */}
            <SectionGallery 
              siteId={currentSite.id} 
              activeTheme={currentSite.target_theme || currentSite.active_theme} 
            />
          </>
        ) : (
          <div className="p-8 text-center bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-subtle space-y-3 max-w-lg mx-auto mt-12">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center mx-auto border border-brand-200 dark:border-brand-500/20">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              No Site Selected
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect a WordPress site or select an existing one to browse its installed theme sections.
            </p>
            <button
              onClick={() => setIsAddSiteModalOpen(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              Add WordPress Site
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteSectionsPage;
