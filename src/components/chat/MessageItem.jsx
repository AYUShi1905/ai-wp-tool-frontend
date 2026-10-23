import React, { memo, useState } from 'react';
import { Bot, User, Image as ImageIcon, RotateCcw, Maximize2, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { UIBlueprintCard } from './UIBlueprintCard';
import { StagedCodePreview } from './StagedCodePreview';
import { ActionGate } from './ActionGate';
import { ImageLightboxModal } from './ImageLightboxModal';
import { MarkdownRenderer } from '../common/MarkdownRenderer';

/**
 * Isolated active assistant controls subcomponent.
 * Only subscribes to deployment/revision/staged-edit state when active on the latest assistant turn.
 */
const ActiveAssistantControls = memo(({ stagedFiles = [], status }) => {
  const {
    approveStagedCode,
    updateStagedFileContent,
    revertStagedFileContent,
    hasUnsavedEdits,
    submitRevisionFeedback,
    isDeploying,
    isRevising
  } = useSite();

  return (
    <>
      {stagedFiles && stagedFiles.length > 0 && (
        <StagedCodePreview 
          stagedFiles={stagedFiles}
          isEditable={status === 'interrupted'}
          onUpdateFileContent={updateStagedFileContent}
          onRevertFileContent={revertStagedFileContent}
        />
      )}

      {status === 'interrupted' && (
        <ActionGate
          status="interrupted"
          onApprove={approveStagedCode}
          onRequestRevision={submitRevisionFeedback}
          isDeploying={isDeploying}
          isRevising={isRevising}
          hasUnsavedEdits={hasUnsavedEdits}
          unsavedFiles={stagedFiles.filter((f) => f.is_user_modified)}
        />
      )}
    </>
  );
});

export const MessageItem = memo(({ message, isLatestAssistant = false }) => {
  const { user } = useAuth();
  const { 
    sendMessage,
    isGenerating,
    activeThreadState,
    activeSite
  } = useSite();

  const [lightboxImg, setLightboxImg] = useState(null);

  const isUser = message.sender === 'user';
  const stagedFiles = message.staged_files || (isLatestAssistant ? activeThreadState?.stagedFiles : null) || [];
  const uiBlueprint = message.ui_blueprint || null;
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
            previewUrl={activeSite?.url ? `${activeSite.url.replace(/\/$/, '')}/preview` : null}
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

          {/* Live Theme Preview Button after section deployment */}
          {!isUser && activeSite?.url && (filesWritten.length > 0 || message.files_written?.length > 0) && (
            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Section deployed to live theme
              </span>
              <a
                href={`${activeSite.url.replace(/\/$/, '')}/preview`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 transition-colors shadow-2xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Live Preview</span>
              </a>
            </div>
          )}

          {/* 1-Click Retry Prompt Button for Error Responses */}
          {message.is_error && message.retry_prompt && (
            <div className="mt-3 pt-2.5 border-t border-red-200/60 dark:border-red-500/20 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                Prompt failed to process.
              </span>
              <button
                type="button"
                onClick={() => sendMessage(message.retry_prompt, message.retry_attachments || [])}
                disabled={isGenerating}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                title="Retry sending this prompt"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>Retry Prompt</span>
              </button>
            </div>
          )}

          {/* Render Image Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.attachments.map((att, idx) => {
                const isUrl = att.type === 'url' || att.url;
                const linkHref = att.url || att.previewUrl;

                return (
                  <div 
                    key={att.id || idx}
                    onClick={() => {
                      if (linkHref) {
                        setLightboxImg({
                          src: linkHref,
                          name: att.name || 'Mockup Image',
                          size: isUrl ? 'Web URL' : att.size || ''
                        });
                      }
                    }}
                    className="group/img relative rounded-xl overflow-hidden bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-white/10 p-1.5 flex items-center gap-2.5 cursor-pointer hover:border-brand-500/40 transition-all"
                    title="Click to zoom / preview image"
                  >
                    {(att.previewUrl || att.url) ? (
                      <div className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100">
                        <img 
                          src={att.previewUrl || att.url} 
                          alt={att.name || 'Mockup Image'} 
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity text-white">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>
                      </div>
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

          {/* Render Staged Code Tabs & HITL Controls: interactive for latest assistant turn; static for history */}
          {isLatestAssistant ? (
            <ActiveAssistantControls 
              stagedFiles={stagedFiles}
              status={status}
            />
          ) : (
            stagedFiles && stagedFiles.length > 0 && (
              <StagedCodePreview 
                stagedFiles={stagedFiles}
                isEditable={false}
              />
            )
          )}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      <ImageLightboxModal
        isOpen={Boolean(lightboxImg)}
        onClose={() => setLightboxImg(null)}
        imageSrc={lightboxImg?.src}
        imageName={lightboxImg?.name}
        imageSize={lightboxImg?.size}
      />
    </div>
  );
}, (prevProps, nextProps) => {
  // Always re-render if role or latest assistant status changed
  if (prevProps.isLatestAssistant !== nextProps.isLatestAssistant) return false;
  // Always re-render if message object changed
  if (prevProps.message !== nextProps.message) return false;
  // Latest assistant turn stays dynamic to follow active streaming & staging updates
  if (nextProps.isLatestAssistant) return false;
  // All historical messages are purely static: skip re-rendering
  return true;
});
