import React, { useState } from 'react';
import { 
  Rocket, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Send, 
  Copy, 
  Check, 
  RefreshCw, 
  FileCheck, 
  Edit3, 
  AlertCircle,
  X,
  FolderCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export const ActionGate = ({
  status, // 'interrupted' | 'completed' | 'conversational'
  onApprove,
  onRequestRevision,
  isDeploying = false,
  isRevising = false,
  filesWritten = [],
  backupJobId = null,
  latestMessage = ''
}) => {
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [backupCopied, setBackupCopied] = useState(false);

  const handleCopyBackup = () => {
    if (!backupJobId) return;
    navigator.clipboard.writeText(backupJobId);
    setBackupCopied(true);
    setTimeout(() => setBackupCopied(false), 2000);
  };

  const handleSendFeedback = (e) => {
    e?.preventDefault();
    if (!feedbackText.trim() || isRevising) return;
    onRequestRevision(feedbackText.trim());
    setFeedbackText('');
    setIsRevisionOpen(false);
  };

  // If status is interrupted: render HITL Approval & Feedback Gate
  if (status === 'interrupted') {
    return (
      <div className="my-3 rounded-2xl bg-white dark:bg-dark-surface border-2 border-brand-500/40 dark:border-brand-500/50 shadow-card p-4 sm:p-5 space-y-4">

        {/* Deployment Confirmation (when files were already written in this response) */}
        {filesWritten && filesWritten.length > 0 && (
          <div className="rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-300/80 dark:border-emerald-500/30 p-2.5 sm:p-3 text-xs shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-semibold text-emerald-950 dark:text-emerald-100 text-xs">
                  Deployed to WordPress Theme
                </span>
                <button
                  type="button"
                  onClick={() => setShowFiles(prev => !prev)}
                  className="flex items-center gap-1 font-mono text-[11px] text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-emerald-100 bg-emerald-100/70 dark:bg-emerald-500/20 px-2 py-0.5 rounded transition-colors"
                  title="Toggle file list"
                >
                  <span>{filesWritten.length} {filesWritten.length === 1 ? 'file' : 'files'}</span>
                  {showFiles ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>
              {backupJobId && (
                <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                  <span className="text-emerald-800/80 dark:text-emerald-300/70 hidden sm:inline">Backup:</span>
                  <span className="bg-emerald-100/70 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 px-2 py-0.5 rounded border border-emerald-200/80 dark:border-emerald-500/30 max-w-[120px] truncate">
                    {backupJobId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyBackup}
                    title="Copy Backup ID"
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-200/70 hover:bg-emerald-200 dark:bg-emerald-500/30 dark:hover:bg-emerald-500/40 text-emerald-900 dark:text-emerald-100 text-[11px] font-medium transition-colors"
                  >
                    {backupCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
            {showFiles && (
              <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-500/20 space-y-1 font-mono text-[11px]">
                {filesWritten.map((filePath, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-emerald-900 dark:text-emerald-200 truncate">
                    <FileCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{filePath}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Gate Banner Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 border border-brand-200 dark:border-brand-500/30 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                  Review Staged Code
                </h4>
                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.2 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400 border border-amber-200 dark:border-amber-500/25">
                  Awaiting Review
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Review the staged WordPress section files above before deploying to your target theme.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons Row */}
        {!isRevisionOpen && (
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
            
            {/* Approve & Deploy Button */}
            <button
              type="button"
              onClick={onApprove}
              disabled={isDeploying || isRevising}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 dark:hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isDeploying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Deploying & Creating Backup...</span>
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  <span>Approve & Deploy to Theme</span>
                </>
              )}
            </button>

            {/* Request Changes / Revision Button */}
            <button
              type="button"
              onClick={() => setIsRevisionOpen(true)}
              disabled={isDeploying || isRevising}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-card dark:hover:bg-slate-800 border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Edit3 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Request Changes</span>
            </button>
          </div>
        )}

        {/* Expandable Feedback / Revision Form */}
        {isRevisionOpen && (
          <form onSubmit={handleSendFeedback} className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span>Specify Revisions for AI</span>
              </label>
              <button
                type="button"
                onClick={() => setIsRevisionOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="e.g. Change primary CTA button to sapphire blue, make font title bold, and add an icon upload field..."
              rows={3}
              autoFocus
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 resize-none"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRevisionOpen(false)}
                disabled={isRevising}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!feedbackText.trim() || isRevising}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors disabled:opacity-40"
              >
                {isRevising ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Revising...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Revision</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // If status is completed or files were written (non-interrupted): render compact deployment confirmation bar
  if (status === 'completed' || (filesWritten && filesWritten.length > 0)) {
    return (
      <div className="my-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-300/80 dark:border-emerald-500/30 p-2.5 sm:p-3 text-xs shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-semibold text-emerald-950 dark:text-emerald-100 text-xs">
              Deployed to WordPress Theme
            </span>
            {filesWritten && filesWritten.length > 0 && (
              <button
                type="button"
                onClick={() => setShowFiles(prev => !prev)}
                className="flex items-center gap-1 font-mono text-[11px] text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-emerald-100 bg-emerald-100/70 dark:bg-emerald-500/20 px-2 py-0.5 rounded transition-colors"
                title="Toggle file list"
              >
                <span>{filesWritten.length} {filesWritten.length === 1 ? 'file' : 'files'}</span>
                {showFiles ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>
          {backupJobId && (
            <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
              <span className="text-emerald-800/80 dark:text-emerald-300/70 hidden sm:inline">Backup:</span>
              <span className="bg-emerald-100/70 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 px-2 py-0.5 rounded border border-emerald-200/80 dark:border-emerald-500/30 max-w-[120px] truncate">
                {backupJobId}
              </span>
              <button
                type="button"
                onClick={handleCopyBackup}
                title="Copy Backup ID"
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-200/70 hover:bg-emerald-200 dark:bg-emerald-500/30 dark:hover:bg-emerald-500/40 text-emerald-900 dark:text-emerald-100 text-[11px] font-medium transition-colors"
              >
                {backupCopied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
        {showFiles && filesWritten && filesWritten.length > 0 && (
          <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-500/20 space-y-1 font-mono text-[11px]">
            {filesWritten.map((filePath, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-emerald-900 dark:text-emerald-200 truncate">
                <FileCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{filePath}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
};
