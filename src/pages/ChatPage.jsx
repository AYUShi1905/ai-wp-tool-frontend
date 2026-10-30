import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';

export const ChatPage = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { selectChat, activeChatId, siteChats, isLoadingThreads, isLoadingThreadHistory } = useSite();

  useEffect(() => {
    if (chatId && chatId !== activeChatId) {
      selectChat(chatId);
    }
  }, [chatId, activeChatId, selectChat]);

  // Synchronize URL if chatId is absent (/chat) or points to a stale/non-existent thread
  useEffect(() => {
    if (isLoadingThreads || !activeChatId) return;

    // Case 1: Parameter absent (/chat) -> replace URL with active thread without pushing to history
    if (!chatId) {
      navigate(`/chat/${activeChatId}`, { replace: true });
      return;
    }

    // Case 2: Parameter present but thread does not exist after threads and history finished loading
    if (!isLoadingThreadHistory && siteChats.length > 0) {
      const exists = siteChats.some((c) => c.id === chatId);
      if (!exists && activeChatId !== chatId) {
        navigate(`/chat/${activeChatId}`, { replace: true });
      }
    }
  }, [chatId, siteChats, activeChatId, isLoadingThreads, isLoadingThreadHistory, navigate]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F7F5F0] dark:bg-dark-bg transition-colors duration-150">
      {/* Chat Stream Feed */}
      <MessageList />

      {/* Chat Input Bar */}
      <ChatInput />
    </div>
  );
};

