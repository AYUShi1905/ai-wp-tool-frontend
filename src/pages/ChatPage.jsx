import React from 'react';
import { ChatHeader } from '../components/chat/ChatHeader';
import { SidebarLayout } from '../components/sidebar/SidebarLayout';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { AddSiteModal } from '../components/site/AddSiteModal';
import { SiteManagementModal } from '../components/site/SiteManagementModal';

export const ChatPage = () => {
  return (
    <div className="h-screen w-screen flex flex-col bg-dark-bg text-slate-100 overflow-hidden">
      {/* Top Header */}
      <ChatHeader />

      {/* Main Content Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        <SidebarLayout />

        {/* Central Chat Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-dark-bg relative">
          {/* Chat Stream Feed */}
          <MessageList />

          {/* Chat Input Bar featuring '+' Plus image attachment icon */}
          <ChatInput />
        </main>
      </div>

      {/* Global Add Site Modal */}
      <AddSiteModal />

      {/* Global Site Management & Settings Modal */}
      <SiteManagementModal />
    </div>
  );
};

