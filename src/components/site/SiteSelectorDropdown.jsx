import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, ChevronDown, Plus, Check, Trash2, Unlink, RefreshCw, Folder, Terminal, Settings, Lock } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { SiteActionConfirmModal } from './SiteActionConfirmModal';

export const SiteSelectorDropdown = () => {
  const navigate = useNavigate();
  const { sites, activeSite, selectSite, disconnectSite, reconnectSite, deleteSite, setIsAddSiteModalOpen } = useSite();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Confirmation Modal State
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    actionType: 'disconnect', // 'disconnect' | 'delete'
    targetSite: null
  });
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openConfirmModal = (site, actionType, e) => {
    e.stopPropagation();
    setActionModal({
      isOpen: true,
      actionType,
      targetSite: site
    });
  };

  const handleConfirmAction = async () => {
    if (!actionModal.targetSite) return;
    setIsProcessingAction(true);
    try {
      if (actionModal.actionType === 'disconnect') {
        disconnectSite(actionModal.targetSite.id);
      } else if (actionModal.actionType === 'delete') {
        await deleteSite(actionModal.targetSite.id);
      }
      setActionModal({ isOpen: false, actionType: 'disconnect', targetSite: null });
    } finally {
      setIsProcessingAction(false);
    }
  };

  const isActiveDisconnected = activeSite?.connection_status === 'disconnected';

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-dark-card border border-dark-border hover:border-slate-600 transition-all text-left group"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${
            isActiveDisconnected ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
          }`} />
          <div className="flex flex-col">
            <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">
              {isActiveDisconnected ? 'Site Disconnected' : 'Active Isolated Site'}
            </span>
            <span className="text-xs font-semibold text-white max-w-[140px] truncate group-hover:text-brand-300 transition-colors">
              {activeSite ? (activeSite.name || activeSite.siteLabel) : 'No Site Selected'}
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-dark-surface border border-dark-border rounded-2xl shadow-2xl overflow-hidden z-40 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-4 py-2.5 border-b border-dark-border bg-dark-card/50 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Configured Sites ({sites.length})
              </span>
              <span className="text-[10px] bg-brand-500/10 text-brand-300 px-2 py-0.5 rounded-full border border-brand-500/20 font-medium">
                Context Isolated
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
              {sites.map((site) => {
                const isSelected = activeSite?.id === site.id;
                const isSiteDisconnected = site.connection_status === 'disconnected';
                const displayName = site.name || site.siteLabel;
                
                return (
                  <div
                    key={site.id}
                    onClick={() => {
                      selectSite(site.id);
                      setIsOpen(false);
                    }}
                    className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-brand-600/15 border border-brand-500/30 text-white'
                        : 'hover:bg-dark-card text-slate-300 hover:text-white border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className={`p-1.5 rounded-lg shrink-0 ${
                        isSiteDisconnected 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                      }`}>
                        {isSiteDisconnected ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold truncate">{displayName}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-400 shrink-0" />}
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 truncate">
                          {site.wp_root_path || site.hostUrl || site.host}
                        </p>

                        {/* Status Badges */}
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          {isSiteDisconnected ? (
                            <span className="text-[9px] bg-amber-500/15 text-amber-400 px-1.5 py-0.2 rounded border border-amber-500/25 font-semibold">
                              Disconnected
                            </span>
                          ) : (
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-500/20">
                              Connected
                            </span>
                          )}

                          {site.wp_cli_available && !isSiteDisconnected && (
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-500/20">
                              WP-CLI
                            </span>
                          )}
                          {site.acf_active && !isSiteDisconnected && (
                            <span className="text-[9px] bg-purple-500/10 text-purple-400 px-1.5 py-0.2 rounded border border-purple-500/20">
                              ACF Active
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Site Action Buttons */}
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isSiteDisconnected ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            reconnectSite(site.id);
                          }}
                          title="Reconnect site"
                          className="p-1.5 text-slate-400 hover:text-brand-300 hover:bg-brand-500/15 rounded-lg transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          onClick={(e) => openConfirmModal(site, 'disconnect', e)}
                          title="Disconnect site"
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/15 rounded-lg transition-all"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {sites.length > 1 && (
                        <button
                          onClick={(e) => openConfirmModal(site, 'delete', e)}
                          title="Permanently remove site connection"
                          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/15 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-2 border-t border-dark-border bg-dark-card/30 space-y-1.5">
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsAddSiteModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-brand-600/20 hover:bg-brand-600 text-brand-300 hover:text-white border border-brand-500/30 text-xs font-semibold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Remote Site</span>
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/sites');
                }}
                className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-xl bg-dark-card hover:bg-slate-800 text-slate-300 hover:text-white border border-dark-border text-xs font-medium transition-all"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Manage All Sites & Settings</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Human Approval Confirmation Modal */}
      <SiteActionConfirmModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, actionType: 'disconnect', targetSite: null })}
        onConfirm={handleConfirmAction}
        actionType={actionModal.actionType}
        site={actionModal.targetSite}
        isLoading={isProcessingAction}
      />
    </>
  );
};
