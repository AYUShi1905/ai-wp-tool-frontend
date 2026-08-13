import React, { useState, useEffect } from 'react';
import { 
  Globe, Server, ShieldCheck, Terminal, CheckCircle, 
  Trash2, RefreshCw, Palette, Plus, X, Loader2, AlertCircle, HardDrive, Key
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { siteService } from '../../services/siteService';

export const SiteManagementModal = () => {
  const { 
    sites, 
    activeSiteId, 
    selectSite, 
    deleteSite, 
    updateTargetTheme, 
    testSiteConnection, 
    isSiteManagementOpen, 
    setIsSiteManagementOpen, 
    setIsAddSiteModalOpen 
  } = useSite();

  const [selectedSiteId, setSelectedSiteId] = useState(null);
  
  // Theme state
  const [themes, setThemes] = useState([]);
  const [activeThemeSlug, setActiveThemeSlug] = useState('');
  const [selectedTargetTheme, setSelectedTargetTheme] = useState('');
  const [isFetchingThemes, setIsFetchingThemes] = useState(false);
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [themeSuccessMsg, setThemeSuccessMsg] = useState('');

  // Diagnostics state
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  // Status & Error state
  const [error, setError] = useState('');

  // Sync selected site when modal opens
  useEffect(() => {
    if (isSiteManagementOpen) {
      const targetId = activeSiteId || (sites[0]?.id || null);
      setSelectedSiteId(targetId);
      setError('');
      setTestResult(null);
      setThemeSuccessMsg('');
    }
  }, [isSiteManagementOpen, activeSiteId, sites]);

  const site = sites.find(s => s.id === selectedSiteId) || sites[0] || null;

  // Load themes when site selection changes
  useEffect(() => {
    if (site) {
      setSelectedTargetTheme(site.target_theme || '');
      fetchThemes(site.id);
    }
  }, [selectedSiteId]);

  const fetchThemes = async (siteId) => {
    if (!siteId) return;
    setIsFetchingThemes(true);
    setThemeSuccessMsg('');
    try {
      const res = await siteService.getSiteThemes(siteId);
      if (res.themes) {
        setThemes(res.themes);
        setActiveThemeSlug(res.active_theme || '');
      }
    } catch (err) {
      console.warn('Could not fetch live themes for site:', err.message);
      setThemes([]);
    } finally {
      setIsFetchingThemes(false);
    }
  };

  const handleSaveTargetTheme = async () => {
    if (!site || !selectedTargetTheme) return;
    setIsSavingTheme(true);
    setError('');
    setThemeSuccessMsg('');
    try {
      await updateTargetTheme(site.id, selectedTargetTheme);
      setThemeSuccessMsg(`Target deployment theme set to "${selectedTargetTheme}"`);
    } catch (err) {
      setError(err.message || 'Failed to update target theme.');
    } finally {
      setIsSavingTheme(false);
    }
  };

  const handleTestConnection = async () => {
    if (!site) return;
    setIsTesting(true);
    setTestResult(null);
    setError('');
    try {
      const res = await testSiteConnection(site.id);
      setTestResult(res);
    } catch (err) {
      setError(err.message || 'Connection test failed.');
    } finally {
      setIsTesting(false);
    }
  };

  const handleDeleteSite = async () => {
    if (!site) return;
    if (window.confirm(`Are you sure you want to disconnect site "${site.name || site.host}"?`)) {
      await deleteSite(site.id);
      const remaining = sites.filter(s => s.id !== site.id);
      if (remaining.length > 0) {
        setSelectedSiteId(remaining[0].id);
      } else {
        setIsSiteManagementOpen(false);
      }
    }
  };

  if (!isSiteManagementOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsSiteManagementOpen(false)}
      />

      {/* Main Dialog Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-dark-surface border border-dark-border rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border bg-dark-card/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-500/10 text-brand-400 rounded-xl border border-brand-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Site Management & Settings</h3>
              <p className="text-xs text-slate-400">Configure remote server ports, deployment themes, and connection status</p>
            </div>
          </div>

          <button
            onClick={() => setIsSiteManagementOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-dark-border rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          
          {/* Left Sidebar: Sites List */}
          <div className="w-64 border-r border-dark-border bg-dark-bg/60 p-3 flex flex-col justify-between shrink-0 overflow-y-auto">
            <div className="space-y-1">
              <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Connected Sites ({sites.length})
              </div>

              {sites.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No connected sites.
                </div>
              ) : (
                sites.map((s) => {
                  const isSelected = selectedSiteId === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedSiteId(s.id);
                        selectSite(s.id);
                      }}
                      className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                        isSelected
                          ? 'bg-brand-600/15 border border-brand-500/30 text-white shadow-sm'
                          : 'hover:bg-dark-card text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-800 text-slate-400'}`}>
                        <Globe className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                          {s.name || s.siteLabel || 'Site'}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 truncate">
                          {s.host}:{s.port || 22}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Add New Site Button at bottom of sidebar */}
            <div className="pt-3 border-t border-dark-border">
              <button
                onClick={() => {
                  setIsSiteManagementOpen(false);
                  setIsAddSiteModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Remote Site</span>
              </button>
            </div>
          </div>

          {/* Right Main Details View */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!site ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                <Globe className="w-12 h-12 mb-3 text-slate-600" />
                <h4 className="text-base font-semibold text-white">No Site Selected</h4>
                <p className="text-xs text-slate-500 max-w-xs mt-1">Select a site from the list or add a new remote WordPress server.</p>
              </div>
            ) : (
              <>
                {/* Site Header Banner */}
                <div className="bg-dark-card border border-dark-border rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-white">{site.name || site.siteLabel || 'WordPress Site'}</h4>
                        <span className="text-[10px] uppercase bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20">
                          {(site.connection_type || 'SSH').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">{site.url || site.host}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleTestConnection}
                    disabled={isTesting}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-dark-bg hover:bg-slate-800 border border-dark-border text-xs font-semibold text-slate-200 transition-all disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-brand-400 ${isTesting ? 'animate-spin' : ''}`} />
                    <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {testResult && (
                  <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${testResult.status === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-red-500/10 border-red-500/20 text-red-300'}`}>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{testResult.message || 'Connection verified successfully.'}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span>WP-CLI: <strong>{testResult.wp_cli_available ? 'Yes' : 'No'}</strong></span>
                      <span>ACF: <strong>{testResult.acf_active ? 'Active' : 'Inactive'}</strong></span>
                    </div>
                  </div>
                )}

                {/* Grid Section 1: Server Configuration */}
                <div className="bg-dark-card/50 border border-dark-border rounded-2xl p-4 space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-brand-400" />
                    Server Configuration & Network Details
                  </h5>

                  <div className="grid grid-cols-2 gap-4 pt-1 text-xs">
                    <div className="p-3 bg-dark-bg border border-dark-border/60 rounded-xl space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Host Address</span>
                      <p className="font-mono text-slate-200">{site.host || 'Not set'}</p>
                    </div>

                    <div className="p-3 bg-dark-bg border border-dark-border/60 rounded-xl space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Port Number</span>
                      <p className="font-mono text-slate-200">{site.port || 22}</p>
                    </div>

                    <div className="p-3 bg-dark-bg border border-dark-border/60 rounded-xl space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Username & Auth</span>
                      <p className="font-mono text-slate-200">{site.username || 'user'} ({site.auth_method || 'password'})</p>
                    </div>

                    <div className="p-3 bg-dark-bg border border-dark-border/60 rounded-xl space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500">WordPress Root Path</span>
                      <p className="font-mono text-slate-200 truncate">{site.wp_root_path || '/var/www/html'}</p>
                    </div>
                  </div>
                </div>

                {/* Grid Section 2: Deployment Target Theme */}
                <div className="bg-dark-card/50 border border-dark-border rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Palette className="w-4 h-4 text-purple-400" />
                      Target Deployment Theme
                    </h5>

                    <button
                      onClick={() => fetchThemes(site.id)}
                      disabled={isFetchingThemes}
                      className="text-[11px] text-brand-400 hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isFetchingThemes ? 'animate-spin' : ''}`} />
                      <span>Refresh Themes</span>
                    </button>
                  </div>

                  {themeSuccessMsg && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs px-3 py-2 rounded-xl">
                      {themeSuccessMsg}
                    </div>
                  )}

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <select
                          value={selectedTargetTheme}
                          onChange={(e) => setSelectedTargetTheme(e.target.value)}
                          className="w-full bg-dark-bg border border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                        >
                          {themes.length === 0 ? (
                            <option value={site.target_theme || ''}>{site.target_theme || 'Select or default theme'}</option>
                          ) : (
                            themes.map((t) => (
                              <option key={t.slug} value={t.slug}>
                                {t.name} ({t.slug}) {t.is_active ? '— Active' : ''}
                              </option>
                            ))
                          )}
                        </select>
                      </div>

                      <button
                        onClick={handleSaveTargetTheme}
                        disabled={isSavingTheme || !selectedTargetTheme}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-600/20 transition-all disabled:opacity-50 shrink-0"
                      >
                        {isSavingTheme ? 'Saving...' : 'Set Target Theme'}
                      </button>
                    </div>

                    {site.target_theme_path && (
                      <p className="text-[11px] text-slate-400 font-mono">
                        Deploy Path: <span className="text-slate-200">{site.target_theme_path}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="border border-red-500/20 bg-red-500/5 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-red-400 uppercase tracking-wider">Disconnect Remote Site</h5>
                    <p className="text-[11px] text-slate-400">Remove saved SSH/FTP connection credentials for this site.</p>
                  </div>

                  <button
                    onClick={handleDeleteSite}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 rounded-xl text-xs font-semibold transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Disconnect Site</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
