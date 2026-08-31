import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';

export const ChatPage = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { selectChat, activeChatId, siteChats, isLoadingThreadHistory } = useSite();

  useEffect(() => {
    if (chatId && chatId !== activeChatId) {
      selectChat(chatId);
    }
  }, [chatId, activeChatId, selectChat]);

  // Synchronize URL if route parameter points to non-existent or stale thread
  useEffect(() => {
    if (chatId && siteChats.length > 0 && !isLoadingThreadHistory) {
      const exists = siteChats.some((c) => c.id === chatId);
      if (!exists && activeChatId && activeChatId !== chatId) {
        navigate(`/chat/${activeChatId}`, { replace: true });
      }
    }
  }, [chatId, siteChats, activeChatId, isLoadingThreadHistory, navigate]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-dark-bg transition-colors duration-150">
      {/* Chat Stream Feed */}
      <MessageList />

      {/* Chat Input Bar */}
      <ChatInput />
    </div>
  );
};

