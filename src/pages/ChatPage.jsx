import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';

export const ChatPage = () => {
  const { chatId } = useParams();
  const { selectChat, activeChatId } = useSite();

  useEffect(() => {
    if (chatId && chatId !== activeChatId) {
      selectChat(chatId);
    }
  }, [chatId, activeChatId]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-dark-bg transition-colors duration-150">
      {/* Chat Stream Feed */}
      <MessageList />

      {/* Chat Input Bar */}
      <ChatInput />
    </div>
  );
};
