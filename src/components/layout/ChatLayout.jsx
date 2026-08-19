import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { ChatHeader } from '../chat/ChatHeader';
import { SidebarLayout } from '../sidebar/SidebarLayout';
import { AddSiteModal } from '../site/AddSiteModal';
import { ThemeMismatchModal } from '../chat/ThemeMismatchModal';

export const ChatLayout = () => {
  const { activeSite } = useSite();
  const [isThemeMismatchOpen, setIsThemeMismatchOpen] = useState(false);

  // Check if active site has theme mismatch and has not been permanently dismissed in localStorage
  useEffect(() => {
    if (
      activeSite &&
      activeSite.active_theme &&
      activeSite.target_theme &&
      activeSite.target_theme !== activeSite.active_theme
    ) {
      const storageKey = `dismissed_theme_warning_${activeSite.id}_${activeSite.target_theme}`;
      let isDismissed = false;
      try {
        isDismissed = localStorage.getItem(storageKey) === 'true';
      } catch (e) {}

      if (!isDismissed) {
        setIsThemeMismatchOpen(true);
      } else {
        setIsThemeMismatchOpen(false);
      }
    } else {
      setIsThemeMismatchOpen(false);
    }
  }, [activeSite?.id, activeSite?.target_theme, activeSite?.active_theme]);

  const handleCloseThemeMismatch = () => {
    setIsThemeMismatchOpen(false);
    if (activeSite?.id && activeSite?.target_theme) {
      const storageKey = `dismissed_theme_warning_${activeSite.id}_${activeSite.target_theme}`;
      try {
        localStorage.setItem(storageKey, 'true');
      } catch (e) {
        console.warn('Could not save dismissal to localStorage:', e);
      }
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-150">
      {/* Top Chat Header */}
      <ChatHeader />

      {/* Main Workspace Layout Shell */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Persistent Chat Sidebar */}
        <SidebarLayout />

        {/* Central Chat Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-dark-bg relative overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* Global Add Site Modal */}
      <AddSiteModal />

      {/* Persistent Theme Inactive Warning Pop-up Modal */}
      <ThemeMismatchModal
        isOpen={isThemeMismatchOpen}
        onClose={handleCloseThemeMismatch}
        site={activeSite}
      />
    </div>
  );
};

// Also export as AppLayout for backwards compatibility
export const AppLayout = ChatLayout;

