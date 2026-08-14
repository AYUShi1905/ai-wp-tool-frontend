import React from 'react';
import { Bot, User, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

// Lightweight, safe Markdown Renderer for chat messages
const FormattedMarkdown = ({ content }) => {
  if (!content) return null;

  // Split into paragraphs by double linebreaks
  const paragraphs = content.split(/\n\n+/);

  return (
    <div className="space-y-2.5">
      {paragraphs.map((para, pIdx) => {
        // Handle bullet lists
        if (para.trim().startsWith('* ') || para.trim().startsWith('- ')) {
          const listItems = para.split('\n').filter(line => line.trim());
          return (
            <ul key={pIdx} className="list-disc list-inside space-y-1 my-1 text-slate-700 dark:text-slate-200">
              {listItems.map((item, lIdx) => (
                <li key={lIdx}>
                  {renderFormattedInlineText(item.replace(/^[\*\-]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={pIdx} className="leading-relaxed">
            {renderFormattedInlineText(para)}
          </p>
        );
      })}
    </div>
  );
};

// Helper to render bold (**text**), inline code (`code`), and links ([text](url))
function renderFormattedInlineText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 font-mono text-[12px] border border-slate-200 dark:border-brand-500/30"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part === '\n') {
      return <br key={idx} />;
    }
    return part;
  });
}

export const MessageItem = ({ message }) => {
  const { user } = useAuth();
  const { activeSite } = useSite();
  const isUser = message.sender === 'user';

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

      {/* Content Bubble */}
      <div className={`flex flex-col max-w-[85%] sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Header */}
        <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {isUser ? user?.full_name || user?.name || 'You' : 'WP AI Assistant'}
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
        <div className={`rounded-2xl p-4 shadow-card text-sm leading-relaxed ${
          isUser
            ? 'bg-brand-600 text-white rounded-tr-xs'
            : 'bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 rounded-tl-xs'
        }`}>
          
          {/* Render Markdown Content */}
          <FormattedMarkdown content={message.text} />

          {/* Attached Images */}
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
                    <span className="text-[10px] text-slate-500 dark:text-slate-300">{att.size || 'Attached image'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
