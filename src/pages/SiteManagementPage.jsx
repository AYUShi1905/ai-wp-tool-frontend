import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Globe, Server, CheckCircle, Trash2, RefreshCw, Palette, 
  Plus, Loader2, AlertCircle, AlertTriangle, HardDrive, Folder, Key, Save, 
  Eye, EyeOff, Edit3, ArrowLeft, Unlink, Lock, Search, Sun, Moon, Layers, Shield, ExternalLink,
  ChevronDown, SlidersHorizontal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { siteService } from '../services/siteService';
import { SiteActionConfirmModal } from '../components/site/SiteActionConfirmModal';
import { ThemeMismatchModal } from '../components/chat/ThemeMismatchModal';
import { isValidSiteUrl, getWpAdminUrl } from '../utils/validationHelper';

export const SiteManagementPage = () => {
  const navigate = useNavigate();
  const { siteId: routeSiteId } = useParams();
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  const { 
    sites, 
    activeSiteId, 
    activeChatId,
    selectSite, 
    disconnectSite,
    reconnectSite,
    deleteSite, 
    updateSite, 
    testSiteConnection, 
    setIsAddSiteModalOpen,
    showToast
  } = useSite();

  const [selectedSiteId, setSelectedSiteId] = useState(routeSiteId || activeSiteId || null);
  const [isEditingSite, setIsEditingSite] = useState(false);
  const [siteSearchQuery, setSiteSearchQuery] = useState('');
  const [mismatchSite, setMismatchSite] = useState(null);

  // Human Approval Action Modal
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    actionType: 'disconnect', // 'disconnect' | 'delete' | 'edit'
    targetSite: null,
    pendingData: null
  });
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const actionsMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(e.target)) {
        setIsActionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Form State
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [wpRootPath, setWpRootPath] = useState('');

  // Discovered Root Paths / Projects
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

  // Find currently targeted site
  const site = sites.find(s => s.id === (routeSiteId || selectedSiteId)) || sites[0] || null;
  const wpAdminUrl = getWpAdminUrl(site?.url);

  const checkIsThemeInitialized = (themeSlug) => {
    if (!themeSlug) return true;
    const themeObj = themes.find((t) => t.slug === themeSlug);
    if (themeObj && typeof themeObj.is_initialized === 'boolean') {
      return themeObj.is_initialized;
    }
    return true;
  };

  // Sync route param with internal selectedSiteId
  useEffect(() => {
    if (routeSiteId && sites.some(s => s.id === routeSiteId)) {
      setSelectedSiteId(routeSiteId);
    } else if (sites.length > 0) {
      const fallbackId = activeSiteId || sites[0].id;
      setSelectedSiteId(fallbackId);
    }
  }, [routeSiteId, sites, activeSiteId]);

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

      fetchThemes(site.id);
      fetchProjects(site.id);
    }
  }, [site?.id]);

  useEffect(() => {
    if (site?.target_theme) {
      setSelectedTargetTheme(site.target_theme);
    }
  }, [site?.target_theme]);

  const fetchProjects = async (siteId) => {
    if (!siteId) return;
    setIsScanningProjects(true);
    try {
      const res = await siteService.discoverProjectsForSite(siteId);
      if (res.discovered_projects) {
        setDiscoveredProjects(res.discovered_projects);
      }
    } catch (err) {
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
        const realActive = res.active_theme || res.themes.find((t) => t.is_active)?.slug || '';
        setActiveThemeSlug(realActive);
      }
    } catch (err) {
      setThemes([]);
    } finally {
      setIsFetchingThemes(false);
    }
  };

  const handleSelectSite = (siteId) => {
    setSelectedSiteId(siteId);
    selectSite(siteId);
    navigate(`/sites/${siteId}`, { replace: true });
  };

  const handleBackToChat = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(activeChatId ? `/chat/${activeChatId}` : '/chat', { replace: true });
    }
  };

  const validateForm = () => {
    const errors = {};

    // Site display name
    if (!siteName || !siteName.trim()) {
      errors.siteName = 'Site display name is required.';
    } else if (siteName.trim().length < 2) {
      errors.siteName = 'Site name must be at least 2 characters.';
    }

    // Public URL
    if (siteUrl && siteUrl.trim()) {
      if (!isValidSiteUrl(siteUrl)) {
        errors.siteUrl = 'Enter a valid URL (e.g. https://mysite.com or localhost).';
      }
    }

    // Host address
    if (!host || !host.trim()) {
      errors.host = 'Server host address or IP is required.';
    } else if (/\s/.test(host.trim())) {
      errors.host = 'Host address cannot contain whitespace.';
    }

    // Port number
    if (port === '' || port === null || port === undefined) {
      errors.port = 'Port number is required (default 22).';
    } else {
      const p = Number(port);
      if (!Number.isInteger(p) || p < 1 || p > 65535) {
        errors.port = 'Port must be an integer between 1 and 65535.';
      }
    }

    // Username
    if (!username || !username.trim()) {
      errors.username = 'SSH / FTP username is required.';
    }

    // WordPress Root Path
    if (!wpRootPath || !wpRootPath.trim()) {
      errors.wpRootPath = 'WordPress root directory path is required.';
    }

    // Password (if provided)
    if (password && password.trim() && password.length < 4) {
      errors.password = 'Password must be at least 4 characters if modifying.';
    }

    return errors;
  };

  const handleSaveChanges = (e) => {
    if (e) e.preventDefault();

    const targetSiteId = site?.id || selectedSiteId || (sites[0]?.id || null);
    if (!targetSiteId) {
      setError('No valid site selected to update.');
      return;
    }

    setError('');
    setSuccessMsg('');

    // Step 1: Run comprehensive form validation
    const validationErrors = validateForm();
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0];
      setError(`Validation error: ${firstError}`);
      return;
    }

    // Step 2: Prepare payload and request Human Approval confirmation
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

    // Step 3: Check if selected target theme differs from active server theme (Active vs Target Mismatch)
    const currentActiveTheme = activeThemeSlug || site?.active_theme;
    const hasMismatch = (
      updateData.target_theme &&
      currentActiveTheme &&
      updateData.target_theme !== currentActiveTheme
    );

    if (hasMismatch) {
      // Show Theme Mismatch Warning first so the user can keep or switch theme before final confirmation
      setMismatchSite({
        ...site,
        ...updateData,
        target_theme: updateData.target_theme,
        active_theme: currentActiveTheme
      });
    } else {
      // No mismatch, proceed directly to Confirm Site Configuration Update modal
      setActionModal({
        isOpen: true,
        actionType: 'edit',
        targetSite: site,
        pendingData: updateData
      });
    }
  };

  const handleWarningClose = ({ dontAskAgain = false, action = 'keep' } = {}) => {
    if (!mismatchSite) return;

    if (dontAskAgain) {
      try {
        const ackKey = user?.id ? `theme_warning_ack_${user.id}_${mismatchSite.id}` : `theme_warning_ack_${mismatchSite.id}`;
        localStorage.setItem(
          ackKey,
          JSON.stringify({
            target_theme: mismatchSite.target_theme,
            active_theme: mismatchSite.active_theme
          })
        );
      } catch (e) {
        console.warn('Could not save theme warning acknowledgment:', e);
      }
    }

    const finalTheme = (action === 'switch' && mismatchSite.active_theme)
      ? mismatchSite.active_theme
      : (selectedTargetTheme || mismatchSite.target_theme);

    const updateData = {
      name: siteName.trim(),
      url: siteUrl.trim() || null,
      host: host.trim(),
      port: Number(port),
      username: username.trim(),
      wp_root_path: wpRootPath.trim(),
      target_theme: finalTheme || null
    };

    if (password && password.trim()) {
      updateData.password = password;
    }

    const currentSite = mismatchSite;
    setMismatchSite(null);

    // Trigger "Confirm Site Configuration Update" modal AFTER the warning
    setActionModal({
      isOpen: true,
      actionType: 'edit',
      targetSite: currentSite,
      pendingData: updateData
    });
  };

  const handleWarningSwitchToActive = (activeTheme) => {
    setSelectedTargetTheme(activeTheme);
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

        await updateSite(targetId, updateData);

        setSuccessMsg('Site configuration approved and saved successfully!');
        if (showToast) showToast('Site settings updated successfully!', 'success');
        setPassword('');
        setFormErrors({});
        setIsEditingSite(false);
      } else if (actionModal.actionType === 'delete') {
        const targetId = actionModal.targetSite.id;
        await deleteSite(targetId);
        const remaining = sites.filter(s => s.id !== targetId);
        if (remaining.length > 0) {
          handleSelectSite(remaining[0].id);
        } else {
          navigate('/sites', { replace: true });
        }
      } else if (actionModal.actionType === 'disconnect') {
        const targetId = actionModal.targetSite.id;
        await disconnectSite(targetId);
        const remaining = sites.filter(s => s.id !== targetId);
        if (remaining.length > 0) {
          handleSelectSite(remaining[0].id);
        } else {
          navigate('/sites', { replace: true });
        }
      }
      setActionModal({ isOpen: false, actionType: 'disconnect', targetSite: null, pendingData: null });
    } catch (err) {
      let friendlyError = err.message || 'Action failed.';
      switch (err.code) {
        case 'PERMISSION_DENIED':
          friendlyError = 'You do not have permission to modify or manage this site.';
          break;
        case 'REMOTE_CONNECTION_ERROR':
          friendlyError = 'Cannot reach remote WordPress server. Verify host IP, port, and SSH/FTP credentials.';
          break;
        case 'SITE_NOT_FOUND':
          friendlyError = 'Site not found or unlinked from your account.';
          break;
        default:
          break;
      }
      setError(friendlyError);
      if (showToast) showToast(friendlyError, 'error');
    } finally {
      setIsProcessingAction(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-150">
      {/* Top Page Banner Header */}
      <div className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface flex items-center justify-between shrink-0 z-10 shadow-subtle">
        <div className="flex items-center gap-3">
          {/* Back to Chat Button */}
          <button
            onClick={handleBackToChat}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white border border-slate-200 dark:border-dark-border text-xs font-semibold transition-all group shadow-xs"
            title="Return to AI Chat"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Chat</span>
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-dark-border mx-1 hidden sm:block" />

          <div className="p-2 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 rounded-xl border border-brand-200 dark:border-brand-500/20 shadow-xs hidden sm:flex">
            <Server className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
              {isEditingSite ? "Edit Site Settings & Server Configuration" : "Remote Site Operations Center"}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block leading-tight">
              Manage remote WordPress servers, SSH/FTP credentials, and deployment themes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Add New Site Button */}
          <button
            onClick={() => setIsAddSiteModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs hover:shadow-subtle transition-all shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add New Site</span>
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Column: Sites Navigation List */}
        <div className="w-80 border-r border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surface/40 p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="px-1 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                Configured Sites ({sites.length})
              </div>
            </div>

            {/* Search Sites Bar */}
            {sites.length > 3 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={siteSearchQuery}
                  onChange={(e) => setSiteSearchQuery(e.target.value)}
                  placeholder="Search sites..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 transition-all shadow-xs"
                />
              </div>
            )}

            {sites.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-white dark:bg-dark-card/50 rounded-2xl border border-slate-200 dark:border-dark-border">
                No remote sites connected yet.
              </div>
            ) : (
              sites
                .filter((s) => {
                  if (!siteSearchQuery) return true;
                  const q = siteSearchQuery.toLowerCase();
                  return (
                    (s.name && s.name.toLowerCase().includes(q)) ||
                    (s.siteLabel && s.siteLabel.toLowerCase().includes(q)) ||
                    (s.host && s.host.toLowerCase().includes(q)) ||
                    (s.wp_root_path && s.wp_root_path.toLowerCase().includes(q))
                  );
                })
                .map((s) => {
                  const isSelected = (site?.id === s.id);
                  const isSiteDisconnected = s.connection_status === 'disconnected';
                  return (
                    <button
                      key={s.id}
                      onClick={() => handleSelectSite(s.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all ${
                        isSelected
                          ? 'bg-brand-50 dark:bg-brand-600/15 border border-brand-200 dark:border-brand-500/40 text-brand-950 dark:text-white shadow-xs'
                          : 'hover:bg-slate-100 dark:hover:bg-dark-card text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${
                        isSelected 
                          ? (isSiteDisconnected ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300')
                          : (isSiteDisconnected ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-slate-100 dark:bg-dark-card text-slate-500 dark:text-dark-muted')
                      }`}>
                        {isSiteDisconnected ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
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
                          {s.url ? s.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : `${s.host}:${s.port || 22}`}
                        </p>
                      </div>
                    </button>
                  );
                })
            )}
          </div>
        </div>

        {/* Right Main Body View */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-5xl mx-auto">
          {!site ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
              <Globe className="w-16 h-16 mb-4 text-slate-400 dark:text-slate-600" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Site Selected</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">Select a site from the left list or click "Add New Site" to connect a remote WordPress installation.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Site Header Banner */}
              <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-5 flex items-center justify-between shadow-card">
                <div className="flex items-center gap-4">
                  <div className={`p-3.5 rounded-2xl border ${
                    site.connection_status === 'disconnected'
                      ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                      : 'bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-500/10 dark:text-brand-400 dark:border-brand-500/20'
                  }`}>
                    {site.connection_status === 'disconnected' ? <Lock className="w-7 h-7" /> : <Globe className="w-7 h-7" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{site.name || site.siteLabel || 'WordPress Site'}</h3>
                      <span className="text-[10px] uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20">
                        {(site.connection_type || 'SSH').toUpperCase()}
                      </span>
                      {site.connection_status === 'disconnected' ? (
                        <span className="text-[10px] uppercase bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400 px-2.5 py-0.5 rounded-full font-bold border border-amber-200 dark:border-amber-500/25">
                          Disconnected
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-500/20">
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {site.url ? (
                        <span className="font-mono text-slate-700 dark:text-slate-300">{site.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                      ) : (
                        <span>Public URL not configured</span>
                      )}
                      {' • Theme: '}
                      <span className="font-semibold text-slate-700 dark:text-slate-300 font-mono">
                        {site.target_theme || 'Active Theme'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="relative" ref={actionsMenuRef}>
                  {!isEditingSite && (
                    <button
                      type="button"
                      onClick={() => setIsActionsOpen(!isActionsOpen)}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-dark-bg dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-xs font-semibold text-slate-800 dark:text-slate-100 transition-all cursor-pointer shadow-xs group"
                      title="Manage site and launch shortcuts"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-brand-600 dark:text-brand-400 group-hover:rotate-90 transition-transform duration-200" />
                      <span>Site Actions</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isActionsOpen ? 'rotate-180' : ''}`} />
                    </button>
                  )}

                  {isActionsOpen && !isEditingSite && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-elevated overflow-hidden z-40 animate-in fade-in zoom-in-95 duration-150 p-1.5 space-y-0.5">
                      {/* Edit Settings */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionsOpen(false);
                          setIsEditingSite(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
                      >
                        <Edit3 className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                        <span>Edit Settings</span>
                      </button>

                      {/* Test Connection / Reconnect */}
                      {site.connection_status === 'disconnected' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setIsActionsOpen(false);
                            reconnectSite(site.id);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors cursor-pointer text-left"
                        >
                          <RefreshCw className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Reconnect Site</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setIsActionsOpen(false);
                            handleTestConnection();
                          }}
                          disabled={isTesting}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left disabled:opacity-50"
                        >
                          <RefreshCw className={`w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 ${isTesting ? 'animate-spin' : ''}`} />
                          <span>{isTesting ? 'Testing Connection...' : 'Test Connection'}</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-slate-100 dark:border-dark-border/60" />

                      {/* Theme Sections */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionsOpen(false);
                          navigate(`/sites/${site.id}/sections`);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
                      >
                        <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                        <span>Theme Sections</span>
                      </button>

                      {/* Backups & Version History */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsActionsOpen(false);
                          navigate(`/sites/${site.id}/backups`);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left"
                      >
                        <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                        <span>Backups & History</span>
                      </button>

                      {/* Remote WP Admin */}
                      {wpAdminUrl && (
                        <a
                          href={wpAdminUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsActionsOpen(false)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors cursor-pointer text-left group/admin"
                        >
                          <div className="flex items-center gap-2.5">
                            <ExternalLink className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                            <span>Open WP Admin</span>
                          </div>
                          <span className="text-[10px] text-slate-400 group-hover/admin:text-brand-500">↗</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {successMsg && (
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {testResult && (
                <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between ${testResult.status === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-300'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{testResult.message || 'Connection verified successfully.'}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span>WP-CLI: <strong>{testResult.wp_cli_available ? 'Yes' : 'No'}</strong></span>
                    <span>ACF: <strong>{testResult.acf_active ? 'Active' : 'Inactive'}</strong></span>
                  </div>
                </div>
              )}

              {/* MODE 1: READ-ONLY VIEW (DEFAULT) */}
              {!isEditingSite ? (
                <div className="space-y-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Server & Installation Specifications
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Display Name */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                        <Globe className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                        <span>Site Display Name</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{site.name || site.siteLabel || 'WordPress Site'}</p>
                    </div>

                    {/* Public Site URL */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                          <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>Public Site URL</span>
                        </div>
                        {wpAdminUrl && (
                          <a
                            href={wpAdminUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 hover:underline"
                            title="Open WordPress Admin dashboard"
                          >
                            <span>/wp-admin</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{site.url || 'Not configured'}</p>
                    </div>

                    {/* Host & Port */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                        <HardDrive className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Host & Port</span>
                      </div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{site.host}:{site.port || 22}</p>
                    </div>

                    {/* Username */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 shadow-xs">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                        <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>SSH / FTP Username</span>
                      </div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{site.username || 'deploy_user'}</p>
                    </div>

                    {/* WP Root Path */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 col-span-1 sm:col-span-2 shadow-xs">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                        <Folder className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>WordPress Root Directory Path</span>
                      </div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{site.wp_root_path || 'Not specified'}</p>
                    </div>

                    {/* Target Theme */}
                    <div className="p-4 bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl space-y-1.5 col-span-1 sm:col-span-2 shadow-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-400">
                          <Palette className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>Target Deployment Theme</span>
                        </div>
                        {activeThemeSlug && (
                          site.target_theme === activeThemeSlug ? (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Active on Server</span>
                            </span>
                          ) : (
                            <span className="text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 font-mono px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/30">
                              ⚠️ Not Active on Server (Active: {activeThemeSlug})
                            </span>
                          )
                        )}
                      </div>
                      <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white truncate">{site.target_theme || 'Not specified'}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-dark-border">
                    <div className="flex items-center gap-2.5">
                      {site.connection_status === 'disconnected' ? (
                        <button
                          type="button"
                          onClick={() => reconnectSite(site.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/20 dark:hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-white border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Reconnect Site</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActionModal({ isOpen: true, actionType: 'disconnect', targetSite: site })}
                          className="flex items-center gap-2 px-4 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-600/20 dark:hover:bg-amber-600 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-white border border-amber-200 dark:border-amber-500/30 rounded-xl text-xs font-semibold transition-all shrink-0 shadow-xs cursor-pointer"
                        >
                          <Unlink className="w-4 h-4" />
                          <span>Disconnect Site</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsEditingSite(true)}
                      className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit Site Settings</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* MODE 2: EDITABLE FORM */
                <form onSubmit={handleSaveChanges} className="space-y-6">
                  {/* General Site Info */}
                  <div className="bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-card">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                      General Site Information
                    </h4>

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
                          className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                            formErrors.siteName ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                          } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none transition-all shadow-xs`}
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
                          className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                            formErrors.siteUrl ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                          } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none transition-all shadow-xs`}
                        />
                        {formErrors.siteUrl && (
                          <p className="text-[11px] text-red-500 mt-1">{formErrors.siteUrl}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Server Details */}
                  <div className="bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-card">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                      Server & Network Details
                    </h4>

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
                          className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                            formErrors.host ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                          } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all shadow-xs`}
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
                          className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                            formErrors.port ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                          } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all shadow-xs`}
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
                          className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                            formErrors.username ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                          } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all shadow-xs`}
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
                            className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                              formErrors.password ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                            } rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all shadow-xs`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {formErrors.password && (
                          <p className="text-[11px] text-red-500 mt-1">{formErrors.password}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* WordPress Root Path Dropdown Selection */}
                  <div className="bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-card">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <Folder className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        WordPress Root Directory <span className="text-red-500">*</span>
                      </h4>

                      <button
                        type="button"
                        onClick={() => fetchProjects(site.id)}
                        disabled={isScanningProjects}
                        className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isScanningProjects ? 'animate-spin' : ''}`} />
                        <span>{isScanningProjects ? 'Scanning...' : 'Re-scan Projects'}</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      <select
                        value={wpRootPath}
                        onChange={(e) => {
                          setWpRootPath(e.target.value);
                          if (formErrors.wpRootPath) setFormErrors(prev => ({ ...prev, wpRootPath: null }));
                        }}
                        className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all cursor-pointer shadow-xs"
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

                      <input
                        type="text"
                        value={wpRootPath}
                        onChange={(e) => {
                          setWpRootPath(e.target.value);
                          if (formErrors.wpRootPath) setFormErrors(prev => ({ ...prev, wpRootPath: null }));
                        }}
                        placeholder="/var/www/html/custom-wp-dir"
                        className={`w-full bg-slate-50 dark:bg-dark-bg border ${
                          formErrors.wpRootPath ? 'border-red-500 dark:border-red-500 ring-2 ring-red-500/20' : 'border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25'
                        } rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none transition-all shadow-xs`}
                      />
                      {formErrors.wpRootPath && (
                        <p className="text-[11px] text-red-500 mt-1">{formErrors.wpRootPath}</p>
                      )}
                    </div>
                  </div>

                  {/* Target Theme Selection */}
                  <div className="bg-white dark:bg-dark-card/50 border border-slate-200 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-card">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        Target Deployment Theme
                      </h4>

                      <button
                        type="button"
                        onClick={() => fetchThemes(site.id)}
                        disabled={isFetchingThemes}
                        className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isFetchingThemes ? 'animate-spin' : ''}`} />
                        <span>Refresh Themes</span>
                      </button>
                    </div>

                    <select
                      value={selectedTargetTheme}
                      onChange={(e) => {
                        setSelectedTargetTheme(e.target.value);
                      }}
                      className="w-full bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none transition-all shadow-xs cursor-pointer"
                    >
                      {themes.length === 0 ? (
                        <option value={site.target_theme || ''}>{site.target_theme || 'Select theme'}</option>
                      ) : (
                        themes.map((t) => {
                          const isServerActive = t.is_active || (activeThemeSlug && t.slug === activeThemeSlug);
                          return (
                            <option key={t.slug} value={t.slug}>
                              {t.name} ({t.slug}){isServerActive ? ' — (Active on Server)' : ''}
                            </option>
                          );
                        })
                      )}
                    </select>

                    {/* Uninitialized Theme Warning */}
                    {(() => {
                      const isInitialized = checkIsThemeInitialized(selectedTargetTheme);
                      if (selectedTargetTheme && !isInitialized) {
                        return (
                          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-800 dark:text-amber-200 text-xs shadow-2xs animate-in fade-in duration-150">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">Theme Not Initialized:</span> The theme <strong>'{selectedTargetTheme}'</strong> has not been initialized yet on this site. Saving will initialize this theme.
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-dark-border">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingSite(false);
                        setFormErrors({});
                      }}
                      className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Cancel Editing</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleSaveChanges}
                        disabled={isSaving || isProcessingAction}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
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

      {/* Theme Inactive Warning Pop-up Modal */}
      <ThemeMismatchModal
        isOpen={Boolean(mismatchSite)}
        onClose={handleWarningClose}
        onSwitchToActive={handleWarningSwitchToActive}
        site={mismatchSite}
      />
    </div>
  );
};
