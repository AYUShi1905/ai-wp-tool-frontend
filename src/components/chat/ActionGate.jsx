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
  FolderCheck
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

  // If status is completed or files were written: render theme deployment confirmation banner
  if (status === 'completed' || (filesWritten && filesWritten.length > 0)) {
    return (
      <div className="my-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-teal-500/10 dark:from-emerald-500/20 dark:via-emerald-500/10 dark:to-teal-500/20 border border-emerald-300 dark:border-emerald-500/40 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 shrink-0 shadow-2xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                  Deployed to WordPress Theme
                </h4>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-800 dark:bg-emerald-500/30 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-500/40">
                  Active in Theme
                </span>
              </div>
              <p className="text-xs text-emerald-900/80 dark:text-emerald-300/80 mt-0.5">
                {latestMessage || 'Files have been written to the WordPress theme with an automatic pre-write backup.'}
              </p>
            </div>
          </div>
        </div>

        {/* Written Files List */}
        {filesWritten && filesWritten.length > 0 && (
          <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-500/20 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
              <FolderCheck className="w-3.5 h-3.5" />
              <span>Written Theme Files ({filesWritten.length})</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
              {filesWritten.map((filePath, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/70 dark:bg-dark-surface/60 border border-emerald-200/70 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200 truncate"
                >
                  <FileCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">{filePath}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Backup Job ID Tag */}
        {backupJobId && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-500/20 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-mono text-[11px]">
              <span>Pre-write Backup Job:</span>
              <strong className="text-emerald-950 dark:text-emerald-100 bg-emerald-100/70 dark:bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-500/30">
                {backupJobId}
              </strong>
            </div>

            <button
              type="button"
              onClick={handleCopyBackup}
              title="Copy Backup ID"
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-100/80 hover:bg-emerald-200/80 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-[11px] font-medium transition-colors"
            >
              {backupCopied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  // If status is interrupted: render HITL Approval & Feedback Gate
  if (status === 'interrupted') {
    return (
      <div className="my-3 rounded-2xl bg-white dark:bg-dark-surface border-2 border-brand-500/40 dark:border-brand-500/50 shadow-card p-4 sm:p-5 space-y-4">
        
        {/* Gate Banner Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 border border-brand-200 dark:border-brand-500/30 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                  Human-in-the-Loop Action Gate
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

  return null;
};
