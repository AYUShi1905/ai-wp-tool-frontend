import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';

export const ChatPage = () => {
  const { chatId } = useParams();
  const { selectChat, activeChatId, activeSite } = useSite();

  useEffect(() => {
    if (chatId && chatId !== activeChatId) {
      selectChat(chatId);
    }
  }, [chatId]);

  const hasThemeMismatch = activeSite?.active_theme && 
    activeSite?.target_theme && 
    activeSite.target_theme !== activeSite.active_theme;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-dark-bg transition-colors duration-150">
      {/* Inactive Target Theme Warning Banner */}
      {hasThemeMismatch && (
        <div className="bg-amber-50 dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/25 px-4 py-2.5 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 shrink-0 z-10 transition-colors">
          <div className="flex items-center gap-2.5 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Note:</strong> You are editing <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded font-mono text-[11px]">'{activeSite.target_theme}'</code>, but <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded font-mono text-[11px]">'{activeSite.active_theme}'</code> is currently the active theme on your live WordPress site. Changes won't be visible on the live site until <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded font-mono text-[11px]">'{activeSite.target_theme}'</code> is activated.
            </span>
          </div>
        </div>
      )}

      {/* Chat Stream Feed */}
      <MessageList />

      {/* Chat Input Bar */}
      <ChatInput />
    </div>
  );
};
