import React, { useState, useEffect } from 'react';
import { 
  Globe, Server, ShieldCheck, Terminal, CheckCircle, 
  Trash2, RefreshCw, Palette, Plus, X, Loader2, AlertCircle, 
  HardDrive, Folder, Key, Save, Search, Hash, Eye, EyeOff, Edit3, ArrowLeft,
  Unlink, Lock, AlertTriangle
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { siteService } from '../../services/siteService';
import { SiteActionConfirmModal } from './SiteActionConfirmModal';

export const SiteManagementModal = () => {
  const { 
    sites, 
    activeSiteId, 
    selectSite, 
    disconnectSite,
    reconnectSite,
    deleteSite, 
    updateSite,
    updateTargetTheme, 
    testSiteConnection, 
    isSiteManagementOpen, 
    setIsSiteManagementOpen, 
    setIsAddSiteModalOpen,
    showToast
  } = useSite();

  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [isEditingSite, setIsEditingSite] = useState(false);

  // Human Approval Action Modal
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    actionType: 'disconnect', // 'disconnect' | 'delete' | 'edit'
    targetSite: null,
    pendingData: null
  });
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  
  // Editable Site Form Inputs
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [wpRootPath, setWpRootPath] = useState('');

  
  // Discovered Root Paths / Projects for Site
  const [discoveredProjects, setDiscoveredProjects] = useState([]);
  const [isScanningProjects, setIsScanningProjects] = useState(false);

  // Theme state
  const [themes, setThemes] = useState([]);
  const [activeThemeSlug, setActiveThemeSlug] = useState('');
  const [selectedTargetTheme, setSelectedTargetTheme] = useState('');
  const [isFetchingThemes, setIsFetchingThemes] = useState(false);
  
  // Status & Notifications
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  // Sync selected site & populate editable form fields when selection changes or modal opens
  const site = sites.find(s => s.id === selectedSiteId) || sites[0] || null;

  useEffect(() => {
    if (isSiteManagementOpen) {
      const targetId = activeSiteId || (sites[0]?.id || null);
      setSelectedSiteId(targetId);
      setIsEditingSite(false);
      setError('');
      setSuccessMsg('');
      setTestResult(null);
      setFormErrors({});
    }
  }, [isSiteManagementOpen, activeSiteId, sites]);

  useEffect(() => {
    if (site) {
      setSiteName(site.name || site.siteLabel || '');
      setSiteUrl(site.url || '');
      setHost(site.host || '');
      setPort(site.port || 22);
      setUsername(site.username || '');
      setPassword('');
      setWpRootPath(site.wp_root_path || '');
      setSelectedTargetTheme(site.target_theme || '');
      setIsEditingSite(false);
      setError('');
      setSuccessMsg('');
      setFormErrors({});

      // Auto load themes & available projects for selected site
      fetchThemes(site.id);
      fetchProjects(site.id);
    }
  }, [selectedSiteId]);

  const fetchProjects = async (siteId) => {
    if (!siteId) return;
    setIsScanningProjects(true);
    try {
      const res = await siteService.discoverProjectsForSite(siteId);
      if (res.discovered_projects) {
        setDiscoveredProjects(res.discovered_projects);
      }
    } catch (err) {
      console.warn('Could not re-discover projects for site:', err.message);
      setDiscoveredProjects([]);
    } finally {
      setIsScanningProjects(false);
    }
  };

  const fetchThemes = async (siteId) => {
    if (!siteId) return;
    setIsFetchingThemes(true);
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

  const validateForm = () => {
    const errors = {};

    if (!siteName || !siteName.trim()) {
      errors.siteName = 'Site display name is required.';
    } else if (siteName.trim().length < 2) {
      errors.siteName = 'Site name must be at least 2 characters.';
    }

    if (siteUrl && siteUrl.trim()) {
      const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
      if (!urlPattern.test(siteUrl.trim()) && !siteUrl.includes('localhost') && !siteUrl.includes('127.0.0.1')) {
        errors.siteUrl = 'Enter a valid URL (e.g. https://mysite.com or localhost).';
      }
    }

    if (!host || !host.trim()) {
      errors.host = 'Server host address or IP is required.';
    } else if (/\s/.test(host.trim())) {
      errors.host = 'Host address cannot contain whitespace.';
    }

    if (port === '' || port === null || port === undefined) {
      errors.port = 'Port number is required (default 22).';
    } else {
      const p = Number(port);
      if (!Number.isInteger(p) || p < 1 || p > 65535) {
        errors.port = 'Port must be an integer between 1 and 65535.';
      }
    }

    if (!username || !username.trim()) {
      errors.username = 'SSH / FTP username is required.';
    }

    if (!wpRootPath || !wpRootPath.trim()) {
      errors.wpRootPath = 'WordPress root directory path is required.';
    }

    if (password && password.trim() && password.length < 4) {
      errors.password = 'Password must be at least 4 characters if modifying.';
    }

    return errors;
  };

  const handleSaveChanges = (e) => {
    if (e) e.preventDefault();

    const targetSiteId = site?.id || activeSiteId || (sites[0]?.id || null);
    if (!targetSiteId) {
      setError('No valid site selected to update.');
      return;
    }

    setError('');
    setSuccessMsg('');

    const validationErrors = validateForm();
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0];
      setError(`Validation error: ${firstError}`);
      return;
    }

    const updateData = {
      name: siteName.trim(),
      url: siteUrl.trim() || null,
      host: host.trim(),
      port: Number(port),
      username: username.trim(),
      wp_root_path: wpRootPath.trim(),
      target_theme: selectedTargetTheme || null
    };

    if (password && password.trim()) {
      updateData.password = password;
    }

    setActionModal({
      isOpen: true,
      actionType: 'edit',
      targetSite: site,
      pendingData: updateData
    });
  };

  const handleTestConnection = async () => {
    if (!site) return;
    setIsTesting(true);
    setTestResult(null);
    setError('');
    try {
      const res = await testSiteConnection(site.id);
      setTestResult(res);
      if (showToast) {
        showToast(res.status === 'success' ? 'Connection test passed!' : 'Connection test failed', res.status === 'success' ? 'success' : 'error');
      }
    } catch (err) {
      setError(err.message || 'Connection test failed.');
      if (showToast) showToast(err.message || 'Connection test failed', 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!actionModal.targetSite) return;
    setIsProcessingAction(true);
    setError('');
    setSuccessMsg('');

    try {
      if (actionModal.actionType === 'edit') {
        const targetId = actionModal.targetSite.id;
        const updateData = actionModal.pendingData;

        await siteService.updateSite(targetId, updateData);
        await updateSite(targetId, updateData);

        setSuccessMsg('Site configuration approved and saved successfully!');
        if (showToast) showToast('Site settings saved successfully!', 'success');
        setPassword('');
        setFormErrors({});
        setIsEditingSite(false);
      } else if (actionModal.actionType === 'disconnect') {
        disconnectSite(actionModal.targetSite.id);
      } else if (actionModal.actionType === 'delete') {
        const targetId = actionModal.targetSite.id;
        await deleteSite(targetId);
        const remaining = sites.filter(s => s.id !== targetId);
        if (remaining.length > 0) {
          setSelectedSiteId(remaining[0].id);
        } else {
          setIsSiteManagementOpen(false);
        }
      }
      setActionModal({ isOpen: false, actionType: 'disconnect', targetSite: null, pendingData: null });
    } catch (err) {
      setError(err.message || 'Action failed.');
      if (showToast) showToast(err.message || 'Action failed.', 'error');
    } finally {
      setIsProcessingAction(false);
    }
  };

  if (!isSiteManagementOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/80 backdrop-blur-xs transition-opacity"
        onClick={() => setIsSiteManagementOpen(false)}
      />

      {/* Main Dialog Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-card/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl border border-brand-200 dark:border-brand-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isEditingSite ? "Edit Site Settings & Credentials" : "Site Management & Overview"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">View server status, WordPress root paths, deployment themes, and credentials</p>
            </div>
          </div>

          <button
            onClick={() => setIsSiteManagementOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-border rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          
          {/* Left Sidebar: Connected Sites List */}
          <div className="w-64 border-r border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-bg/60 p-3 flex flex-col justify-between shrink-0 overflow-y-auto">
            <div className="space-y-1">
              <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                Configured Sites ({sites.length})
              </div>

              {sites.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No connected sites.
                </div>
              ) : (
                sites.map((s) => {
                  const isSelected = selectedSiteId === s.id;
                  const isSiteDisconnected = s.connection_status === 'disconnected';
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedSiteId(s.id);
                        selectSite(s.id);
                      }}
                      className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                        isSelected
                          ? 'bg-brand-50 dark:bg-brand-600/15 border border-brand-200 dark:border-brand-500/30 text-brand-950 dark:text-white shadow-xs'
                          : 'hover:bg-slate-100 dark:hover:bg-dark-card text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${
                        isSelected 
                          ? (isSiteDisconnected ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300')
                          : (isSiteDisconnected ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400')
                      }`}>
                        {isSiteDisconnected ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs font-semibold truncate ${isSelected ? 'text-brand-900 dark:text-white' : 'text-slate-800 dark:text-slate-300'}`}>
                            {s.name || s.siteLabel || 'Site'}
                          </p>
                          {isSiteDisconnected && (
                            <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25 px-1 rounded uppercase font-bold shrink-0">
                              Paused
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                          {s.host}:{s.port || 22}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Add New Site Button */}
            <div className="pt-3 border-t border-slate-200 dark:border-dark-border">
              <button
                onClick={() => {
                  setIsSiteManagementOpen(false);
                  setIsAddSiteModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 dark:hover:bg-brand-600 text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Remote Site</span>
              </button>
            </div>
          </div>

          {/* Right Main View (Read-Only by default vs Editable) */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white dark:bg-transparent">
            {!site ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                <Globe className="w-12 h-12 mb-3 text-slate-400 dark:text-slate-600" />
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">No Site Selected</h4>
                <p className="text-xs text-slate-500 max-w-xs mt-1">Select a site from the left menu or add a new remote WordPress server.</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Site Header Banner */}
                <div className="bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-4 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl border ${
                      site.connection_status === 'disconnected'
                        ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                        : 'bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/20'
                    }`}>
                      {site.connection_status === 'disconnected' ? <Lock className="w-6 h-6" /> : <Globe className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">{site.name || site.siteLabel || 'WordPress Site'}</h4>
                        <span className="text-[10px] uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20">
                          {(site.connection_type || 'SSH').toUpperCase()}
                        </span>
                        {site.connection_status === 'disconnected' ? (
                          <span className="text-[10px] uppercase bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-200 dark:border-amber-500/25">
                            Disconnected
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20">
                            Connected
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">{site.host}:{site.port || 22}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {site.connection_status === 'disconnected' ? (
                      <button
                        type="button"
                        onClick={() => reconnectSite(site.id)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-xs font-semibold text-white transition-all shadow-xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reconnect Site</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleTestConnection}
                        disabled={isTesting}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-dark-bg dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all disabled:opacity-50 shadow-xs"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-brand-600 dark:text-brand-400 ${isTesting ? 'animate-spin' : ''}`} />
                        <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
                      </button>
                    )}

                    {!isEditingSite && (
                      <button
                        type="button"
                        onClick={() => setIsEditingSite(true)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 dark:hover:bg-brand-600 text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-white border border-brand-200 dark:border-brand-500/30 text-xs font-semibold transition-all shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Site Settings</span>
                      </button>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {testResult && (
                  <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${testResult.status === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-300'}`}>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{testResult.message || 'Connection verified successfully.'}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span>WP-CLI: <strong>{testResult.wp_cli_available ? 'Yes' : 'No'}</strong></span>
                      <span>ACF: <strong>{testResult.acf_active ? 'Active' : 'Inactive'}</strong></span>
                    </div>
                  </div>
                )}

                {/* MODE 1: READ-ONLY VIEW (DEFAULT) */}
                {!isEditingSite ? (
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Server & Installation Details
                    </h5>


                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Display Name */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                          <Globe className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                          <span>Site Display Name</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{site.name || site.siteLabel || 'WordPress Site'}</p>
                      </div>

                      {/* Public Site URL */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                          <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>Public Site URL</span>
                        </div>
                        <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{site.url || 'Not configured'}</p>
                      </div>

                      {/* Host & Port */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                          <HardDrive className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Host & Port</span>
                        </div>
                        <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{site.host}:{site.port || 22}</p>
                      </div>

                      {/* SSH / FTP Username */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 shadow-xs">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                          <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>SSH / FTP Username</span>
                        </div>
                        <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{site.username || 'deploy_user'}</p>
                      </div>

                      {/* WordPress Root Path */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-1 col-span-1 sm:col-span-2 shadow-xs">
                        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                          <Folder className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>WordPress Root Directory Path</span>
                        </div>
                        <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{site.wp_root_path || 'Not specified'}</p>
                      </div>

                      {/* Target Deployment Theme */}
                      <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl space-y-2 col-span-1 sm:col-span-2 shadow-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
                            <Palette className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                            <span>Target Deployment Theme</span>
                          </div>
                          {(site.active_theme || activeThemeSlug) && (
                            <span className="text-[10px] bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 font-mono px-2 py-0.5 rounded border border-purple-200 dark:border-purple-500/30">
                              Live Active: {site.active_theme || activeThemeSlug}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">{selectedTargetTheme || site.target_theme || 'Default Theme'}</p>

                        {/* Warning if Target Theme does not match Active Theme */}
                        {(site.active_theme || activeThemeSlug) && (selectedTargetTheme || site.target_theme) && (selectedTargetTheme || site.target_theme) !== (site.active_theme || activeThemeSlug) && (
                          <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <span>
                              <strong>Note:</strong> You are editing <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1 py-0.5 rounded font-mono text-[11px]">'{selectedTargetTheme || site.target_theme}'</code>, but <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1 py-0.5 rounded font-mono text-[11px]">'{site.active_theme || activeThemeSlug}'</code> is currently active on your live WordPress site.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-dark-border">
                      <div className="flex items-center gap-2">
                        {site.connection_status === 'disconnected' ? (
                          <button
                            type="button"
                            onClick={() => reconnectSite(site.id)}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/20 dark:hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-white border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Reconnect Site</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActionModal({ isOpen: true, actionType: 'disconnect', targetSite: site })}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-600/20 dark:hover:bg-amber-600 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-white border border-amber-200 dark:border-amber-500/30 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                            <span>Disconnect Site</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setActionModal({ isOpen: true, actionType: 'delete', targetSite: site })}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-600/10 dark:hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-white border border-red-200 dark:border-red-500/20 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs"
                          title="Permanently remove site configuration and chat history"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Site</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsEditingSite(true)}
                        className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Edit Site Settings</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* MODE 2: EDITABLE FORM */
                  <form onSubmit={handleSaveChanges} className="space-y-6">
                    
                    {/* Section 1: Basic Site Identification */}
                    <div className="bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-4 space-y-4">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        General Site Information
                      </h5>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Site Display Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={siteName}
                            onChange={(e) => {
                              setSiteName(e.target.value);
                              if (formErrors.siteName) setFormErrors(prev => ({ ...prev, siteName: null }));
                            }}
                            placeholder="Client WooCommerce Store"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.siteName ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none shadow-xs`}
                          />
                          {formErrors.siteName && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.siteName}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Public Site URL
                          </label>
                          <input
                            type="text"
                            value={siteUrl}
                            onChange={(e) => {
                              setSiteUrl(e.target.value);
                              if (formErrors.siteUrl) setFormErrors(prev => ({ ...prev, siteUrl: null }));
                            }}
                            placeholder="https://clientstore.com"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.siteUrl ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none shadow-xs`}
                          />
                          {formErrors.siteUrl && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.siteUrl}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Server Credentials & Network Details */}
                    <div className="bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-4 space-y-4">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        Server & Network Details
                      </h5>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Host Address <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={host}
                            onChange={(e) => {
                              setHost(e.target.value);
                              if (formErrors.host) setFormErrors(prev => ({ ...prev, host: null }));
                            }}
                            placeholder="192.168.1.50 or myserver.com"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.host ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                          />
                          {formErrors.host && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.host}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Port Number <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={port}
                            onChange={(e) => {
                              setPort(e.target.value);
                              if (formErrors.port) setFormErrors(prev => ({ ...prev, port: null }));
                            }}
                            placeholder="22"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.port ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                          />
                          {formErrors.port && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.port}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            SSH / FTP Username <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={username}
                            onChange={(e) => {
                              setUsername(e.target.value);
                              if (formErrors.username) setFormErrors(prev => ({ ...prev, username: null }));
                            }}
                            placeholder="deploy_user"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.username ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                          />
                          {formErrors.username && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.username}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                            Password <span className="text-slate-400 dark:text-slate-500">(Leave blank to keep existing)</span>
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (formErrors.password) setFormErrors(prev => ({ ...prev, password: null }));
                              }}
                              placeholder="••••••••••••••••"
                              className={`w-full bg-white dark:bg-dark-bg border ${
                                formErrors.password ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                              } rounded-xl pl-3 pr-9 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                              title={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          {formErrors.password && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.password}</p>
                          )}
                        </div>

                      </div>
                    </div>

                    {/* Section 3: WordPress Root Path Dropdown Selection */}
                    <div className="bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                          <Folder className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          WordPress Root Path Selection <span className="text-red-500">*</span>
                        </h5>

                        <button
                          type="button"
                          onClick={() => fetchProjects(site.id)}
                          disabled={isScanningProjects}
                          className="text-[11px] text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${isScanningProjects ? 'animate-spin' : ''}`} />
                          <span>{isScanningProjects ? 'Scanning...' : 'Re-scan Projects'}</span>
                        </button>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                            WordPress Root Directory Dropdown <span className="text-brand-600 dark:text-brand-400">*</span>
                          </label>
                          <select
                            value={wpRootPath}
                            onChange={(e) => {
                              setWpRootPath(e.target.value);
                              if (formErrors.wpRootPath) setFormErrors(prev => ({ ...prev, wpRootPath: null }));
                            }}
                            className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none cursor-pointer shadow-xs"
                          >
                            {wpRootPath && !discoveredProjects.some(p => p.path === wpRootPath) && (
                              <option value={wpRootPath}>Current: {wpRootPath}</option>
                            )}
                            {discoveredProjects.map((p) => (
                              <option key={p.path} value={p.path}>
                                📁 {p.folder_name} — ({p.path})
                              </option>
                            ))}
                            {discoveredProjects.length === 0 && !wpRootPath && (
                              <option value="">No root paths loaded. Click "Re-scan Projects".</option>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                            Or Specify Custom Root Directory Path
                          </label>
                          <input
                            type="text"
                            value={wpRootPath}
                            onChange={(e) => {
                              setWpRootPath(e.target.value);
                              if (formErrors.wpRootPath) setFormErrors(prev => ({ ...prev, wpRootPath: null }));
                            }}
                            placeholder="/var/www/html/custom-wp-dir"
                            className={`w-full bg-white dark:bg-dark-bg border ${
                              formErrors.wpRootPath ? 'border-red-500 ring-1 ring-red-500/30' : 'border-slate-200 dark:border-dark-border focus:border-brand-500'
                            } rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono outline-none shadow-xs`}
                          />
                          {formErrors.wpRootPath && (
                            <p className="text-[11px] text-red-500 mt-1">{formErrors.wpRootPath}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Section 4: Target Deployment Theme */}
                    <div className="bg-slate-50 dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                          <Palette className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          Target Deployment Theme
                        </h5>

                        <button
                          type="button"
                          onClick={() => fetchThemes(site.id)}
                          disabled={isFetchingThemes}
                          className="text-[11px] text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${isFetchingThemes ? 'animate-spin' : ''}`} />
                          <span>Refresh Themes</span>
                        </button>
                      </div>

                      <div className="space-y-3 pt-1">
                        <select
                          value={selectedTargetTheme}
                          onChange={(e) => setSelectedTargetTheme(e.target.value)}
                          className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none shadow-xs"
                        >
                          {themes.length === 0 ? (
                            <option value={site.target_theme || ''}>{site.target_theme || 'Select or default theme'}</option>
                          ) : (
                            themes.map((t) => (
                              <option key={t.slug} value={t.slug}>
                                {t.name} ({t.slug}) {t.is_active || t.slug === (site.active_theme || activeThemeSlug) ? '— Live Active Theme' : ''}
                              </option>
                            ))
                          )}
                        </select>

                        {/* Warning if Target Theme does not match Active Theme */}
                        {(site.active_theme || activeThemeSlug) && selectedTargetTheme && selectedTargetTheme !== (site.active_theme || activeThemeSlug) && (
                          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <span>
                              <strong>Note:</strong> Selected target theme is <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1 py-0.5 rounded font-mono text-[11px]">'{selectedTargetTheme}'</code>, but <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1 py-0.5 rounded font-mono text-[11px]">'{site.active_theme || activeThemeSlug}'</code> is currently active on your live WordPress site.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Save & Danger Zone Row */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-dark-border">
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingSite(false);
                          setFormErrors({});
                        }}
                        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Cancel Editing</span>
                      </button>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActionModal({ isOpen: true, actionType: 'delete', targetSite: site, pendingData: null })}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-600/10 dark:hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-white border border-red-200 dark:border-red-500/20 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Site</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSaveChanges}
                          disabled={isSaving || isProcessingAction}
                          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
                        >
                          <Save className="w-4 h-4" />
                          <span>{isSaving ? 'Saving Changes...' : 'Save Site Settings'}</span>
                        </button>
                      </div>

                    </div>

                  </form>
                )}

              </div>
            )}
          </div>
        </div>
      </div>

      {/* Human Approval Confirmation Modal */}
      <SiteActionConfirmModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, actionType: 'disconnect', targetSite: null, pendingData: null })}
        onConfirm={handleConfirmAction}
        actionType={actionModal.actionType}
        site={actionModal.targetSite}
        pendingData={actionModal.pendingData}
        isLoading={isProcessingAction}
      />
    </div>
  );
};

