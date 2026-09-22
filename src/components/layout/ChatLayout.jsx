import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { ChatHeader } from '../chat/ChatHeader';
import { SidebarLayout } from '../sidebar/SidebarLayout';
import { AddSiteModal } from '../site/AddSiteModal';
import { ThemeMismatchModal } from '../chat/ThemeMismatchModal';

export const ChatLayout = () => {
  const { user } = useAuth();
  const { activeSite } = useSite();
  const [sessionDismissedKey, setSessionDismissedKey] = useState(null);

  const isMismatch = Boolean(
    activeSite &&
    activeSite.active_theme &&
    activeSite.target_theme &&
    activeSite.target_theme !== activeSite.active_theme
  );

  const currentPairKey = activeSite
    ? `${activeSite.id}_target_${activeSite.target_theme}_active_${activeSite.active_theme}`
    : null;

  const getThemeAckKey = (siteId) => {
    return user?.id ? `theme_warning_ack_${user.id}_${siteId}` : `theme_warning_ack_${siteId}`;
  };

  // Determine if modal should be shown
  let isModalVisible = false;
  if (isMismatch && currentPairKey) {
    try {
      const ackKey = getThemeAckKey(activeSite.id);
      const stored = localStorage.getItem(ackKey) || localStorage.getItem(`theme_warning_ack_${activeSite.id}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Only valid if BOTH target_theme AND active_theme match EXACTLY
        if (
          parsed.target_theme === activeSite.target_theme &&
          parsed.active_theme === activeSite.active_theme
        ) {
          isModalVisible = false;
        } else {
          // ANY change occurred (server theme or target theme)! Wipe old stored pair immediately
          localStorage.removeItem(ackKey);
          localStorage.removeItem(`theme_warning_ack_${activeSite.id}`);
          isModalVisible = sessionDismissedKey !== currentPairKey;
        }
      } else {
        isModalVisible = sessionDismissedKey !== currentPairKey;
      }
    } catch {
      isModalVisible = sessionDismissedKey !== currentPairKey;
    }
  }

  const handleDismissModal = ({ dontAskAgain = false } = {}) => {
    if (!activeSite) return;

    if (dontAskAgain) {
      try {
        const ackKey = getThemeAckKey(activeSite.id);
        localStorage.setItem(
          ackKey,
          JSON.stringify({
            target_theme: activeSite.target_theme,
            active_theme: activeSite.active_theme
          })
        );
      } catch (e) {
        console.warn('Could not save theme warning acknowledgment:', e);
      }
    }

    // Always update React state to immediately close modal in the current session
    setSessionDismissedKey(currentPairKey);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F7F5F0] dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-150 relative">
      {/* Top Chat Header */}
      <ChatHeader />

      {/* Main Workspace Layout Shell */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Persistent Chat Sidebar */}
        <SidebarLayout />

        {/* Central Chat Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#F7F5F0] dark:bg-dark-bg relative overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* Global Add Site Modal */}
      <AddSiteModal />

      {/* Theme Inactive Warning Pop-up Modal */}
      <ThemeMismatchModal
        isOpen={isModalVisible}
        onClose={handleDismissModal}
        site={activeSite}
      />
    </div>
  );
};

