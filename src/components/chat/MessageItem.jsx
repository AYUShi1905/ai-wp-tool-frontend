import React from 'react';
import { Bot, User, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { UIBlueprintCard } from './UIBlueprintCard';
import { StagedCodePreview } from './StagedCodePreview';
import { ActionGate } from './ActionGate';

import { MarkdownRenderer } from '../common/MarkdownRenderer';

export const MessageItem = ({ message, isLatestAssistant = false }) => {
  const { user } = useAuth();
  const { 
    activeSite, 
    approveStagedCode, 
    submitRevisionFeedback, 
    isDeploying, 
    isRevising,
    activeThreadState 
  } = useSite();

  const isUser = message.sender === 'user';
  const stagedFiles = message.staged_files || (isLatestAssistant ? activeThreadState?.stagedFiles : null) || [];
  const uiBlueprint = message.ui_blueprint || (isLatestAssistant ? activeThreadState?.uiBlueprint : null) || null;
  const status = message.status || (isLatestAssistant ? activeThreadState?.status : null) || null;
  const filesWritten = message.files_written || (isLatestAssistant ? activeThreadState?.filesWritten : []) || [];
  const backupJobId = message.backup_job_id || (isLatestAssistant ? activeThreadState?.backupJobId : null) || null;

  return (
    <div className={`flex gap-3.5 max-w-4xl mx-auto ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}>
      {/* Avatar */}
      <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
        isUser 
          ? 'bg-brand-600 text-white ring-2 ring-brand-500/20' 
          : 'bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-brand-600 dark:text-brand-400'
      }`}>
        {isUser ? (
          <User className="w-5 h-5" />
        ) : (
          <Bot className="w-5 h-5 text-brand-600 dark:text-brand-400" />
        )}
      </div>

      {/* Content Bubble Area */}
      <div className={`flex flex-col w-full max-w-[88%] sm:max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Header */}
        <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {isUser ? user?.full_name || user?.name || 'You' : 'WordPress AI Agent'}
          </span>
          <span>•</span>
          <span>{message.timestamp}</span>
          {!isUser && activeSite && (
            <>
              <span>•</span>
              <span className="text-[10px] bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300 px-1.5 py-0.2 rounded border border-brand-200 dark:border-brand-500/20">
                {activeSite.name || activeSite.siteLabel}
              </span>
            </>
          )}
        </div>

        {/* Bubble Box */}
        <div className={`w-full rounded-2xl p-4 shadow-card text-sm leading-relaxed ${
          isUser
            ? 'bg-brand-600 text-white rounded-tr-xs ml-auto max-w-fit'
            : 'bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 rounded-tl-xs'
        }`}>
          
          {/* Render Markdown Text */}
          <MarkdownRenderer content={message.text} />

          {/* Render Image Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.attachments.map((att, idx) => (
                <div 
                  key={att.id || idx}
                  className="group/img relative rounded-xl overflow-hidden bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-white/10 p-1.5 flex items-center gap-2.5"
                >
                  {att.previewUrl ? (
                    <img 
                      src={att.previewUrl} 
                      alt={att.name} 
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300 flex items-center justify-center">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="text-xs font-semibold truncate text-slate-800 dark:text-white">{att.name}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-300">{att.size || 'Attached file'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Render UI Blueprint Card */}
          {uiBlueprint && (
            <UIBlueprintCard blueprint={uiBlueprint} />
          )}

          {/* Render Staged Code Tabs */}
          {stagedFiles && stagedFiles.length > 0 && (
            <StagedCodePreview stagedFiles={stagedFiles} />
          )}

          {/* Render Human-in-the-Loop Action Gate or Deployment Banner */}
          {((isLatestAssistant && status === 'interrupted') || (filesWritten && filesWritten.length > 0) || status === 'completed') && (
            <ActionGate
              status={status}
              onApprove={approveStagedCode}
              onRequestRevision={submitRevisionFeedback}
              isDeploying={isDeploying}
              isRevising={isRevising}
              filesWritten={filesWritten}
              backupJobId={backupJobId}
              latestMessage={message.text}
            />
          )}
        </div>
      </div>
    </div>
  );
};
