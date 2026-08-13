import React, { useRef, useEffect } from 'react';
import { Globe, Plus } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { MessageItem } from './MessageItem';


export const MessageList = () => {
  const { activeMessages, activeSite, setIsAddSiteModalOpen } = useSite();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  if (!activeSite) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-400 flex items-center justify-center border border-brand-500/20 mb-4 animate-bounce">
          <Globe className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Remote Site Selected</h3>
        <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
          Connect your remote WordPress server via SSH/FTP to start an isolated AI management session.
        </p>
        <button
          onClick={() => setIsAddSiteModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Remote Site</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      
      {/* Render Isolated Chat Messages */}
      {activeMessages.map((msg) => (
        <MessageItem key={msg.id} message={msg} />
      ))}

      <div ref={bottomRef} />
    </div>
  );
};

