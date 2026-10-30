import React, { useState, useEffect, useRef } from 'react';
import { Globe, User, Lock, Plus, ShieldCheck, Sparkles, Folder, CheckCircle, ArrowRight, ArrowLeft, Loader2, Palette, Hash, Search, Eye, EyeOff, RefreshCw, AlertTriangle, Key, RotateCcw } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { siteService } from '../../services/siteService';
import { isValidSiteUrl } from '../../utils/validationHelper';

const DRAFT_STORAGE_KEY = 'add_site_wizard_draft';

// In-memory credential store held strictly in JS heap memory during the active session.
// Never written to sessionStorage, localStorage, or cookies.
const inMemoryCredentials = {
  password: '',
  sshKey: '',
  acfLicenseKey: ''
};

export const clearInMemoryCredentials = () => {
  inMemoryCredentials.password = '';
  inMemoryCredentials.sshKey = '';
  inMemoryCredentials.acfLicenseKey = '';
  try {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {}
};

const loadSavedDraft = () => {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      // Security hygiene: strip and sanitize any legacy credentials from storage
      if ('password' in parsed || 'sshKey' in parsed || 'acfLicenseKey' in parsed) {
        delete parsed.password;
        delete parsed.sshKey;
        delete parsed.acfLicenseKey;
        try {
          sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(parsed));
        } catch (e) {}
      }
      return parsed;
    }
    return null;
  } catch (e) {
    return null;
  }
};

export const AddSiteModal = () => {
  const { isAddSiteModalOpen, setIsAddSiteModalOpen, addSite } = useSite();
  const { user } = useAuth();
  const currentUserIdRef = useRef(user?.id);

  const savedDraft = loadSavedDraft();
  const hasCredentialsOnMount = Boolean(inMemoryCredentials.password || inMemoryCredentials.sshKey);
  const initialStep = (savedDraft?.step > 1 && !hasCredentialsOnMount) ? 1 : (savedDraft?.step || 1);

  // Wizard Step State (1: Server Credentials & Discovery, 2: Select Project & Discover Themes, 3: Target Theme & Save)
  const [step, setStep] = useState(initialStep);

  // Step 1 Form Inputs
  const [host, setHost] = useState(savedDraft?.host || '');
  const [username, setUsername] = useState(savedDraft?.username || '');
  const [password, setPassword] = useState(inMemoryCredentials.password || '');
  const [showPassword, setShowPassword] = useState(false);
  const [sshKey, setSshKey] = useState(inMemoryCredentials.sshKey || '');
  const [port, setPort] = useState(savedDraft?.port || '');
  const [authMethod, setAuthMethod] = useState(savedDraft?.authMethod || 'password'); // 'password' | 'ssh_key'

  // Step 2 Discovered Projects & Selection
  const [discoveredProjects, setDiscoveredProjects] = useState(savedDraft?.discoveredProjects || []);
  const [selectedPath, setSelectedPath] = useState(savedDraft?.selectedPath || '');
  const [projectSearchQuery, setProjectSearchQuery] = useState(savedDraft?.projectSearchQuery || '');

  // Step 3 Discovered Themes & Selection
  const [discoveredThemes, setDiscoveredThemes] = useState(savedDraft?.discoveredThemes || []);
  const [activeThemeSlug, setActiveThemeSlug] = useState(savedDraft?.activeThemeSlug || '');
  const [targetTheme, setTargetTheme] = useState(savedDraft?.targetTheme || '');
  const [themeSearchQuery, setThemeSearchQuery] = useState(savedDraft?.themeSearchQuery || '');
  const [siteName, setSiteName] = useState(savedDraft?.siteName || '');
  const [siteUrl, setSiteUrl] = useState(savedDraft?.siteUrl || '');

  // ACF Pro State (Step 2 Gated Verification)
  const [acfProInstalled, setAcfProInstalled] = useState(savedDraft?.acfProInstalled ?? null);
  const [acfLicenseKey, setAcfLicenseKey] = useState(inMemoryCredentials.acfLicenseKey || '');
  const [isSettingUpAcf, setIsSettingUpAcf] = useState(false);
  const [acfSetupSuccess, setAcfSetupSuccess] = useState('');
  const [acfSetupError, setAcfSetupError] = useState('');

  // Status & Error handling
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshingThemes, setIsRefreshingThemes] = useState(false);
  const [isRefreshingProjects, setIsRefreshingProjects] = useState(false);
  const [error, setError] = useState('');

  // Keep in-memory credentials synchronized with component state
  useEffect(() => {
    inMemoryCredentials.password = password;
    inMemoryCredentials.sshKey = sshKey;
    inMemoryCredentials.acfLicenseKey = acfLicenseKey;
  }, [password, sshKey, acfLicenseKey]);

  // Auto-sync draft to sessionStorage whenever non-sensitive inputs change while modal is open
  // IMPORTANT: password, sshKey, and acfLicenseKey are strictly excluded from sessionStorage
  useEffect(() => {
    if (!isAddSiteModalOpen) return;
    const hasData = Boolean(host || username || siteUrl || discoveredProjects.length > 0);
    if (hasData) {
      try {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
          step,
          host,
          username,
          port,
          authMethod,
          siteUrl,
          siteName,
          discoveredProjects,
          selectedPath,
          projectSearchQuery,
          discoveredThemes,
          activeThemeSlug,
          targetTheme,
          themeSearchQuery,
          acfProInstalled
        }));
      } catch (e) {
        // Silently catch quota exceeded
      }
    } else {
      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) {}
    }
  }, [
    isAddSiteModalOpen,
    step, host, username, port, authMethod,
    siteUrl, siteName, discoveredProjects, selectedPath, projectSearchQuery,
    discoveredThemes, activeThemeSlug, targetTheme, themeSearchQuery,
    acfProInstalled
  ]);

  const handleReset = () => {
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {}
    inMemoryCredentials.password = '';
    inMemoryCredentials.sshKey = '';
    inMemoryCredentials.acfLicenseKey = '';
    setStep(1);
    setHost('');
    setUsername('');
    setPassword('');
    setSshKey('');
    setPort('');
    setAuthMethod('password');
    setDiscoveredProjects([]);
    setSelectedPath('');
    setProjectSearchQuery('');
    setDiscoveredThemes([]);
    setActiveThemeSlug('');
    setTargetTheme('');
    setThemeSearchQuery('');
    setSiteName('');
    setSiteUrl('');
    setAcfProInstalled(null);
    setAcfLicenseKey('');
    setIsSettingUpAcf(false);
    setAcfSetupSuccess('');
    setAcfSetupError('');
    setError('');
    setIsLoading(false);
  };

  // Clear in-memory credentials and reset draft when the authenticated user changes
  useEffect(() => {
    if (currentUserIdRef.current && currentUserIdRef.current !== user?.id) {
      clearInMemoryCredentials();
      handleReset();
    }
    currentUserIdRef.current = user?.id;
  }, [user?.id]);

  // Listen to global auth logout event to immediately scrub in-memory credentials
  useEffect(() => {
    const handleLogout = () => {
      clearInMemoryCredentials();
      handleReset();
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // Sync state from draft or reset when modal opens
  useEffect(() => {
    if (isAddSiteModalOpen) {
      const draft = loadSavedDraft();
      if (draft) {
        // If step > 1 but credentials are not available in memory (e.g. after a page reload),
        // gracefully restart from step 1 so the user can re-authenticate.
        const hasCredentials = Boolean(inMemoryCredentials.password || inMemoryCredentials.sshKey);
        const nextStep = (draft.step > 1 && !hasCredentials) ? 1 : (draft.step || 1);

        setStep(nextStep);
        setHost(draft.host || '');
        setUsername(draft.username || '');
        setPassword(inMemoryCredentials.password || '');
        setSshKey(inMemoryCredentials.sshKey || '');
        setPort(draft.port || '');
        setAuthMethod(draft.authMethod || 'password');
        setDiscoveredProjects(draft.discoveredProjects || []);
        setSelectedPath(draft.selectedPath || '');
        setProjectSearchQuery(draft.projectSearchQuery || '');
        setDiscoveredThemes(draft.discoveredThemes || []);
        setActiveThemeSlug(draft.activeThemeSlug || '');
        setTargetTheme(draft.targetTheme || '');
        setThemeSearchQuery(draft.themeSearchQuery || '');
        setSiteName(draft.siteName || '');
        setSiteUrl(draft.siteUrl || '');
        setAcfProInstalled(draft.acfProInstalled ?? null);
        setAcfLicenseKey(inMemoryCredentials.acfLicenseKey || '');
      } else {
        handleReset();
      }
      setError('');
      setIsLoading(false);
    }
  }, [isAddSiteModalOpen]);

  const handleClose = () => {
    // Hide modal while preserving draft state in memory & sessionStorage
    setIsAddSiteModalOpen(false);
  };

  // STEP 1: Discover Projects
  const handleDiscoverProjects = async (e) => {
    e.preventDefault();
    if (!siteUrl || !siteUrl.trim()) {
      setError('Public Website URL is required (e.g. https://example.com)');
      return;
    }
    if (!isValidSiteUrl(siteUrl)) {
      setError('Please enter a valid website URL (e.g. https://example.com or localhost).');
      return;
    }
    if (!host.trim()) {
      setError('Host address is required (e.g. 192.168.1.50 or my-server.com)');
      return;
    }
    if (!username.trim()) {
      setError('SSH / FTP Username is required');
      return;
    }
    if (authMethod === 'password' && !password.trim()) {
      setError('Password is required');
      return;
    }
    if (authMethod === 'ssh_key' && !sshKey.trim()) {
      setError('Private SSH Key is required');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const res = await siteService.discoverProjects({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        url: siteUrl.trim()
      });

      if (res.discovered_projects && res.discovered_projects.length > 0) {
        setDiscoveredProjects(res.discovered_projects);
        setSelectedPath('');
        setAcfProInstalled(null);
        setStep(2);
      } else {
        setError('No WordPress installations (wp-config.php) found on this remote host.');
      }
    } catch (err) {
      setError(err.message || 'Failed to connect to remote host via SSH/FTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Discover Themes & Verify ACF Pro for Selected Project
  const handleDiscoverThemes = async (e) => {
    if (e) e.preventDefault();
    if (!selectedPath) {
      setError('Please select a discovered WordPress project directory');
      return;
    }

    // If ACF Pro was already verified and themes are loaded, proceed to Step 3
    if (acfProInstalled === true && discoveredThemes.length > 0) {
      setStep(3);
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const res = await siteService.discoverThemes({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        wp_root_path: selectedPath,
        url: siteUrl.trim()
      });

      const themes = res.themes || [];
      setDiscoveredThemes(themes);
      setActiveThemeSlug(res.active_theme || '');

      // Check ACF Pro installation status
      const isAcfInstalled = Boolean(res.acf_pro_installed ?? res.acf_active ?? false);
      setAcfProInstalled(isAcfInstalled);
      setAcfSetupSuccess('');
      setAcfSetupError('');

      // Automatically pre-select active theme (is_active === true or matching active_theme), fallback to first
      const activeThemeObj = themes.find(t => t.is_active || (res.active_theme && t.slug === res.active_theme));
      setTargetTheme(activeThemeObj ? activeThemeObj.slug : (themes[0]?.slug || ''));

      // GATE: Only advance to Step 3 if ACF Pro is installed and verified
      if (isAcfInstalled) {
        setStep(3);
      }
    } catch (err) {
      setError(err.message || 'Failed to discover themes for selected project.');
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2.5: Install & Activate ACF Pro
  const handleSetupAcfPro = async (e) => {
    e?.preventDefault();
    if (!siteUrl || !siteUrl.trim()) {
      setAcfSetupError('A public website URL is required to set up ACF Pro. Please enter a URL in Step 1.');
      return;
    }
    if (!acfLicenseKey || !acfLicenseKey.trim() || acfLicenseKey.trim().length < 10) {
      setAcfSetupError('A valid ACF Pro License Key is required (minimum 10 characters)');
      return;
    }

    setAcfSetupError('');
    setAcfSetupSuccess('');
    setIsSettingUpAcf(true);

    try {
      const res = await siteService.setupAcfPro({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        wp_root_path: selectedPath,
        url: siteUrl.trim(),
        license_key: acfLicenseKey.trim()
      });

      setAcfProInstalled(true);
      setAcfSetupSuccess(res.message || 'ACF Pro successfully downloaded, deployed, and activated.');
    } catch (err) {
      setAcfSetupError(err.message || 'Failed to install and activate ACF Pro.');
    } finally {
      setIsSettingUpAcf(false);
    }
  };

  // REFRESH THEMES (Step 3)
  const handleRefreshThemes = async () => {
    if (!selectedPath) return;
    setIsRefreshingThemes(true);
    setError('');

    try {
      const res = await siteService.discoverThemes({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        wp_root_path: selectedPath,
        url: siteUrl.trim()
      });

      const themes = res.themes || [];
      setDiscoveredThemes(themes);
      setActiveThemeSlug(res.active_theme || '');

      if (res.acf_pro_installed !== undefined || res.acf_active !== undefined) {
        setAcfProInstalled(Boolean(res.acf_pro_installed ?? res.acf_active));
      }

      // Retain current targetTheme if it still exists, else auto pre-select live active theme
      const activeThemeObj = themes.find(t => t.is_active || (res.active_theme && t.slug === res.active_theme));
      const stillExists = themes.some(t => t.slug === targetTheme);
      if (!stillExists || !targetTheme) {
        setTargetTheme(activeThemeObj ? activeThemeObj.slug : (themes[0]?.slug || ''));
      }
    } catch (err) {
      setError(err.message || 'Failed to refresh themes from remote server.');
    } finally {
      setIsRefreshingThemes(false);
    }
  };

  // REFRESH / RE-SCAN PROJECTS (Step 2)
  const handleRefreshProjects = async () => {
    setIsRefreshingProjects(true);
    setError('');

    try {
      const res = await siteService.discoverProjects({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        url: siteUrl.trim()
      });

      if (res.discovered_projects && res.discovered_projects.length > 0) {
        setDiscoveredProjects(res.discovered_projects);
        if (!res.discovered_projects.some(p => p.path === selectedPath)) {
          setSelectedPath('');
          setAcfProInstalled(null);
        }
      } else {
        setError('No WordPress installations (wp-config.php) found on this remote host.');
      }
    } catch (err) {
      setError(err.message || 'Failed to re-scan projects from remote server.');
    } finally {
      setIsRefreshingProjects(false);
    }
  };

  // STEP 3: Confirm & Save Site
  const handleConfirmSave = async (e) => {
    e.preventDefault();

    if (!acfProInstalled) {
      setError('ACF Pro verification is mandatory before saving the site.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const newSite = await siteService.createSite({
        host,
        username,
        password: authMethod === 'password' ? password : null,
        ssh_key: authMethod === 'ssh_key' ? sshKey : null,
        port: port ? Number(port) : null,
        wp_root_path: selectedPath,
        target_theme: targetTheme,
        name: siteName,
        url: siteUrl,
        acf_license_key: acfLicenseKey ? acfLicenseKey.trim() : null
      });

      addSite(newSite);
      handleReset();
      setIsAddSiteModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save site connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter Discovered Projects by Search Query
  const filteredProjects = discoveredProjects.filter((proj) => {
    const query = projectSearchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      proj.folder_name?.toLowerCase().includes(query) ||
      proj.path?.toLowerCase().includes(query)
    );
  });

  // Filter Discovered Themes by Search Query
  const filteredThemes = discoveredThemes.filter((t) => {
    const query = themeSearchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      t.name?.toLowerCase().includes(query) ||
      t.slug?.toLowerCase().includes(query)
    );
  });

  return (
    <Modal
      isOpen={isAddSiteModalOpen}
      onClose={handleClose}
      closeOnOutsideClick={false}
      maxWidth="max-w-xl"
      title={
        step === 1 
          ? "Step 1: Connect Remote Server" 
          : step === 2 
            ? "Step 2: Pick WordPress Installation & Verify ACF Pro" 
            : "Step 3: Select Target Theme & Confirm"
      }
      icon={Globe}
    >
      {/* 3-Step Wizard Progress Bar & Reset Action */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex-1 flex items-center gap-2">
          <div className={`flex-1 h-1.5 rounded-full transition-colors ${step >= 1 ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-200 dark:bg-dark-border'}`} />
          <div className={`flex-1 h-1.5 rounded-full transition-colors ${step >= 2 ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-200 dark:bg-dark-border'}`} />
          <div className={`flex-1 h-1.5 rounded-full transition-colors ${step >= 3 ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-200 dark:bg-dark-border'}`} />
        </div>

        {(step > 1 || host || username || siteUrl) && (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors font-medium cursor-pointer shrink-0"
            title="Clear saved draft and start over from Step 1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Start Over</span>
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs px-3.5 py-2.5 rounded-xl">
          {error}
        </div>
      )}

      {/* STEP 1 FORM: SERVER CREDENTIALS & DISCOVERY */}
      {step === 1 && (
        <form onSubmit={handleDiscoverProjects} className="space-y-4">
          <div className="bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 rounded-xl p-3 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
            <p className="text-xs text-brand-700 dark:text-brand-200 leading-relaxed">
              Enter host details and SSH/FTP credentials. System will automatically scan for folders containing <code className="bg-brand-100 dark:bg-brand-950/60 text-brand-800 dark:text-brand-300 px-1 py-0.5 rounded text-[11px]">wp-config.php</code>.
            </p>
          </div>

          {/* Public Website URL (Mandatory) */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Public Website URL <span className="text-brand-600 dark:text-brand-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Globe className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://mysite.com or http://localhost:8000"
                className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs font-mono"
              />
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              Required for remote verification, live theme detection, and 1-click section preview shortcuts (e.g. /preview)
            </p>
          </div>

          {/* Auth Method Selector */}
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMethod('password')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${authMethod === 'password' ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white border border-slate-200 dark:border-dark-border shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
            >
              Password Auth
            </button>
            <button
              type="button"
              onClick={() => setAuthMethod('ssh_key')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${authMethod === 'ssh_key' ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white border border-slate-200 dark:border-dark-border shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
            >
              SSH Key Auth
            </button>
          </div>

          {/* Host & Port Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Host Address <span className="text-brand-600 dark:text-brand-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Globe className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
                  placeholder="192.168.1.50 or myserver.com"
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Port <span className="text-slate-400 dark:text-slate-500">(Optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Hash className="w-3.5 h-3.5" />
                </div>
                <input
                  type="number"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  placeholder="22"
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-8 pr-2 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Username Field */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              SSH / FTP Username <span className="text-brand-600 dark:text-brand-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="deploy_user or root"
                className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Password or SSH Key Input */}
          {authMethod === 'password' ? (
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Password <span className="text-brand-600 dark:text-brand-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Private SSH Key <span className="text-brand-600 dark:text-brand-400">*</span>
              </label>
              <textarea
                value={sshKey}
                onChange={(e) => setSshKey(e.target.value)}
                rows={3}
                placeholder="-----BEGIN OPENSSH PRIVATE KEY-----..."
                className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl p-3 text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none resize-none transition-all shadow-xs"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-dark-border sticky -bottom-5 sm:-bottom-6 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white dark:bg-dark-surface z-10 mt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scanning Server...</span>
                </>
              ) : (
                <>
                  <span>Discover Projects</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 2 FORM: SELECT DISCOVERED PROJECT & VERIFY ACF PRO */}
      {step === 2 && (
        <form onSubmit={handleDiscoverThemes} className="space-y-4">
          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Found {discoveredProjects.length} WordPress installation(s)</span>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-mono px-2 py-0.5 rounded">
              Connection Verified
            </span>
          </div>

          {/* Search Projects Input Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select WordPress Installation <span className="text-brand-600 dark:text-brand-400">*</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshProjects}
                  disabled={isRefreshingProjects || isLoading}
                  className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                  title="Re-scan remote server for WordPress installations"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingProjects ? 'animate-spin' : ''}`} />
                  <span>{isRefreshingProjects ? 'Scanning...' : 'Re-scan'}</span>
                </button>
                <span className="text-[10px] text-slate-500 font-mono">
                  ({filteredProjects.length} of {discoveredProjects.length})
                </span>
              </div>
            </div>

            <div className="relative mb-2">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={projectSearchQuery}
                onChange={(e) => setProjectSearchQuery(e.target.value)}
                placeholder="Search projects by name or path..."
                className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-xs transition-all"
              />
            </div>

            {/* Discovered Projects List */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {filteredProjects.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl">
                  No WordPress projects match "{projectSearchQuery}"
                </div>
              ) : (
                filteredProjects.map((proj) => {
                  const isSelected = selectedPath === proj.path;
                  return (
                    <div
                      key={proj.path}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select WordPress project: ${proj.folder_name || proj.path}`}
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => {
                        if (selectedPath !== proj.path) {
                          setSelectedPath(proj.path);
                          setAcfProInstalled(null);
                          setAcfSetupSuccess('');
                          setAcfSetupError('');
                          if (!siteName) setSiteName(proj.folder_name);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (selectedPath !== proj.path) {
                            setSelectedPath(proj.path);
                            setAcfProInstalled(null);
                            setAcfSetupSuccess('');
                            setAcfSetupError('');
                            if (!siteName) setSiteName(proj.folder_name);
                          }
                        }
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                        isSelected
                          ? 'bg-brand-50 dark:bg-brand-600/15 border-brand-500 text-slate-900 dark:text-white ring-1 ring-brand-500/30'
                          : 'bg-white dark:bg-dark-bg border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300' : 'bg-slate-100 dark:bg-dark-card text-slate-500 dark:text-slate-400'}`}>
                          <Folder className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-semibold text-slate-900 dark:text-white truncate">{proj.folder_name}</h5>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">{proj.path}</p>
                        </div>
                      </div>

                      {isSelected && <CheckCircle className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ACF Pro Verification & Setup Gate (Step 2) */}
          {acfProInstalled === true && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl flex items-center justify-between shadow-2xs animate-in fade-in duration-150">
              <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>ACF Pro Status:</span>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-300 font-mono font-bold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30">
                ✓ ACF Pro Verified & Ready
              </span>
            </div>
          )}

          {acfProInstalled === false && (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-3 shadow-2xs animate-in fade-in duration-150">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    ACF Pro Required (Mandatory)
                  </span>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300/90 mt-0.5 leading-relaxed">
                    ACF Pro is mandatory for dynamic page builder sections. Enter your license key to download and activate it before proceeding to theme selection.
                  </p>
                </div>
              </div>

              {acfSetupError && (
                <div className="p-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg">
                  {acfSetupError}
                </div>
              )}

              {acfSetupSuccess && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs rounded-lg flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{acfSetupSuccess}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <Key className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={acfLicenseKey}
                    onChange={(e) => setAcfLicenseKey(e.target.value)}
                    placeholder="Enter ACF Pro License Key..."
                    className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 font-mono shadow-xs outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSetupAcfPro}
                  disabled={isSettingUpAcf || !acfLicenseKey.trim()}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 shrink-0 shadow-xs cursor-pointer"
                >
                  {isSettingUpAcf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Installing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Install & Activate ACF Pro</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-dark-border sticky -bottom-5 sm:-bottom-6 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white dark:bg-dark-surface z-10 mt-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="submit"
              disabled={isLoading || !selectedPath || acfProInstalled === false || isSettingUpAcf}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              title={
                !selectedPath
                  ? "Select a WordPress project above to proceed"
                  : acfProInstalled === false
                  ? "ACF Pro must be installed and verified before proceeding"
                  : ""
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scanning Themes & ACF...</span>
                </>
              ) : !selectedPath ? (
                <>
                  <Folder className="w-3.5 h-3.5" />
                  <span>Select a Project Above</span>
                </>
              ) : acfProInstalled === false ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Proceed to Theme Selection</span>
                </>
              ) : acfProInstalled === true ? (
                <>
                  <span>Proceed to Theme Selection</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Discover Themes & Verify</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3 FORM: PICK TARGET THEME & SAVE SITE */}
      {step === 3 && (
        <form onSubmit={handleConfirmSave} className="space-y-4">
          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Discovered {discoveredThemes.length} installed theme(s)</span>
            </div>
            {activeThemeSlug && (
              <span className="text-[10px] bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 font-mono px-2 py-0.5 rounded border border-purple-200 dark:border-purple-500/30">
                Active: {activeThemeSlug}
              </span>
            )}
          </div>

          {/* Theme Picker */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select Target Deployment Theme <span className="text-brand-600 dark:text-brand-400">*</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshThemes}
                  disabled={isRefreshingThemes || isLoading}
                  className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 flex items-center gap-1 font-medium disabled:opacity-50"
                  title="Refresh themes list from remote server"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingThemes ? 'animate-spin' : ''}`} />
                  <span>{isRefreshingThemes ? 'Refreshing...' : 'Refresh Themes'}</span>
                </button>
                {discoveredThemes.length > 3 && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    ({filteredThemes.length} of {discoveredThemes.length})
                  </span>
                )}
              </div>
            </div>

            {discoveredThemes.length > 3 && (
              <div className="relative mb-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={themeSearchQuery}
                  onChange={(e) => setThemeSearchQuery(e.target.value)}
                  placeholder="Search installed themes..."
                  className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:focus:ring-brand-500/25 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-xs transition-all"
                />
              </div>
            )}

            {discoveredThemes.length === 0 ? (
              <div className="p-3 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl text-xs text-slate-500 text-center">
                No themes found. You can enter a target theme slug manually or save default.
              </div>
            ) : filteredThemes.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 dark:bg-dark-bg border border-slate-200 dark:border-dark-border rounded-xl">
                No themes match "{themeSearchQuery}"
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {filteredThemes.map((t) => {
                  const isSelected = targetTheme === t.slug;
                  const isUninit = t.is_initialized === false;
                  return (
                    <div
                      key={t.slug || t.path}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select theme: ${t.name || t.slug}`}
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => setTargetTheme(t.slug)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setTargetTheme(t.slug);
                        }
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                        isSelected
                          ? 'bg-brand-50 dark:bg-brand-600/15 border-brand-500 text-slate-900 dark:text-white ring-1 ring-brand-500/30'
                          : 'bg-white dark:bg-dark-bg border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300' : 'bg-slate-100 dark:bg-dark-card text-slate-500 dark:text-slate-400'}`}>
                          <Palette className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">{t.name || t.slug}</span>
                            {(t.is_active || (activeThemeSlug && t.slug === activeThemeSlug)) && (
                              <span className="text-[9px] bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-500/30 uppercase">
                                Active on Server
                              </span>
                            )}
                            {isUninit && (
                              <span className="text-[9px] bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 font-medium px-1.5 py-0.2 rounded border border-amber-200 dark:border-amber-500/30">
                                Not Initialized
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">{t.path || t.slug}</p>
                        </div>
                      </div>

                      {isSelected && <CheckCircle className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Selected Theme Uninitialized Warning */}
            {(() => {
              const selectedObj = discoveredThemes.find(t => t.slug === targetTheme);
              const isUninit = selectedObj && selectedObj.is_initialized === false;
              if (isUninit) {
                return (
                  <div className="mt-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-800 dark:text-amber-200 text-xs shadow-2xs animate-in fade-in duration-150">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Theme Not Initialized:</span> This theme has not been initialized yet. Selecting <strong>'{targetTheme}'</strong> will initialize this theme upon first code deployment.
                    </div>
                  </div>
                );
              }
              return null;
            })()}
          </div>

          {/* Verified ACF Pro Ready Indicator (Step 3) */}
          <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>ACF Pro Status:</span>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-300 font-mono font-bold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30">
              ✓ ACF Pro Verified & Ready
            </span>
          </div>

          {/* Confirmed Website URL Summary */}
          <div className="p-3 bg-slate-50 dark:bg-dark-bg/60 border border-slate-200 dark:border-dark-border rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Globe className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span>Target Website URL:</span>
            </div>
            <span className="font-mono font-semibold text-brand-600 dark:text-brand-400 truncate max-w-[200px] sm:max-w-xs">{siteUrl}</span>
          </div>

          {/* Optional Site Display Name */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Site Display Name <span className="text-slate-400 dark:text-slate-500">(Optional)</span>
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="Client WooCommerce Store"
              className="w-full bg-white dark:bg-dark-bg border border-slate-200 dark:border-dark-border focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none shadow-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-dark-border sticky -bottom-5 sm:-bottom-6 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-white dark:bg-dark-surface z-10 mt-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="submit"
              disabled={isLoading || !acfProInstalled}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white shadow-xs transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Site...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save Site Connection</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};


