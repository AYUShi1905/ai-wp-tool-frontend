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
    approveStagedCode, 
    updateStagedFileContent,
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
        </div>

        {/* Deployment Confirmation (outside bubble, above it — confirms previous action) */}
        {filesWritten && filesWritten.length > 0 && (
          <ActionGate
            filesWritten={filesWritten}
            backupJobId={backupJobId}
          />
        )}

        {/* Bubble Box */}
        <div className={`w-full rounded-2xl p-4 shadow-card text-sm leading-relaxed ${
          isUser
            ? 'bg-brand-600 text-white rounded-tr-xs ml-auto max-w-fit selection:bg-white selection:text-slate-900'
            : 'bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 rounded-tl-xs'
        }`}>
          
          {/* Render Markdown Text */}
          <MarkdownRenderer content={message.text} />

          {/* Render Image Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.attachments.map((att, idx) => {
                const isUrl = att.type === 'url' || att.url;
                const linkHref = att.url || att.previewUrl;

                return (
                  <div 
                    key={att.id || idx}
                    className="group/img relative rounded-xl overflow-hidden bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-white/10 p-1.5 flex items-center gap-2.5"
                  >
                    {att.previewUrl ? (
                      <a 
                        href={linkHref} 
                        target="_blank" 
                        rel="noreferrer noopener"
                        className="block shrink-0 relative group/thumb"
                        title="Click to view full image"
                      >
                        <img 
                          src={att.previewUrl} 
                          alt={att.name} 
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-white/10 hover:opacity-90 transition-opacity"
                        />
                      </a>
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}

                    <div className="flex flex-col min-w-0 pr-2 flex-1">
                      <span className="text-xs font-semibold truncate text-slate-800 dark:text-white" title={att.name}>
                        {att.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-300 flex items-center gap-1">
                        {isUrl ? 'Web Image URL' : att.size || 'Attached file'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Render UI Blueprint Card */}
          {uiBlueprint && (
            <UIBlueprintCard blueprint={uiBlueprint} />
          )}

          {/* Render Staged Code Tabs */}
          {stagedFiles && stagedFiles.length > 0 && (
            <StagedCodePreview 
              stagedFiles={stagedFiles}
              isEditable={isLatestAssistant && status === 'interrupted'}
              onUpdateFileContent={updateStagedFileContent}
            />
          )}

          {/* HITL Approval Gate (inside bubble) */}
          {isLatestAssistant && status === 'interrupted' && (
            <ActionGate
              status={status}
              onApprove={approveStagedCode}
              onRequestRevision={submitRevisionFeedback}
              isDeploying={isDeploying}
              isRevising={isRevising}
            />
          )}
        </div>
      </div>
    </div>
  );
};
