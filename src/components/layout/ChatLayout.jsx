import React from 'react';
import { Outlet } from 'react-router-dom';
import { ChatHeader } from '../chat/ChatHeader';
import { SidebarLayout } from '../sidebar/SidebarLayout';
import { AddSiteModal } from '../site/AddSiteModal';

export const ChatLayout = () => {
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
    </div>
  );
};

// Also export as AppLayout for backwards compatibility
export const AppLayout = ChatLayout;
