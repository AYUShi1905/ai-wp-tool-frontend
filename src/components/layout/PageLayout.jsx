import React from 'react';
import { Outlet } from 'react-router-dom';
import { AddSiteModal } from '../site/AddSiteModal';

export const PageLayout = () => {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#F7F5F0] dark:bg-dark-bg text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-150">
      {/* Main Standalone Workspace */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#F7F5F0] dark:bg-dark-bg relative overflow-hidden">
        <Outlet />
      </main>

      {/* Global Add Site Modal */}
      <AddSiteModal />
    </div>
  );
};
