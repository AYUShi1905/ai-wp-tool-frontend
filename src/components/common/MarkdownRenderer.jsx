import React, { useState, useMemo, memo } from 'react';
import { Copy, Check, Terminal, ExternalLink, Code } from 'lucide-react';

/**
 * Reusable Code Block with syntax styling & one-click copy
 */
const CodeBlock = memo(({ language = '', code = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl bg-slate-900 dark:bg-black/90 border border-slate-800 shadow-md overflow-hidden text-slate-100 text-xs">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-950/80 border-b border-slate-800/80 text-[11px] font-mono text-slate-400 select-none">
        <div className="flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-brand-400" />
          <span className="uppercase font-semibold tracking-wider text-slate-300">
            {language || 'code'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="text-[10px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto font-mono text-[12px] leading-relaxed text-slate-200 bg-[#0c1017]">
        <code>{code}</code>
      </pre>
    </div>
  );
});

/**
 * Render inline markdown styles: Bold, Italic, Code, Links, Strikethrough
 */
export function renderInlineMarkdown(text = '') {
  if (!text) return null;

  // Tokenize regex for inline tokens:
  // 1. Links: [text](url)
  // 2. Bold: **text** or __text__
  // 3. Italic: *text* or _text_
  // 4. Inline Code: `code`
  // 5. Strikethrough: ~~text~~
  const regex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|~~[^~]+~~|\*[^*]+\*|_[^_]+_)/g;

  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Link: [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const rawUrl = (linkMatch[2] || '').trim();
      const isSafeProtocol = /^(https?:\/\/|mailto:)/i.test(rawUrl);

      if (isSafeProtocol) {
        return (
          <a
            key={index}
            href={rawUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-brand-600 dark:text-brand-400 hover:underline font-medium"
          >
            <span>{linkMatch[1]}</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        );
      }

      // If unsafe protocol (e.g. javascript:, data:), render label safely without anchor
      return (
        <span key={index} className="text-slate-700 dark:text-slate-300 font-medium">
          {linkMatch[1]}
        </span>
      );
    }

    // Bold: **text** or __text__
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
      return (
        <strong key={index} className="font-bold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Strikethrough: ~~text~~
    if (part.startsWith('~~') && part.endsWith('~~')) {
      return (
        <del key={index} className="line-through text-slate-400 dark:text-slate-500">
          {part.slice(2, -2)}
        </del>
      );
    }

    // Inline code: `code`
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-slate-100 dark:bg-slate-800/90 text-brand-700 dark:text-brand-300 font-mono text-[12px] border border-slate-200 dark:border-brand-500/25"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Italic: *text* or _text_
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
      return (
        <em key={index} className="italic text-slate-800 dark:text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }

    return part;
  });
}

/**
 * Separate code blocks from normal text
 */
function parseMarkdownBlocks(content) {
  if (!content) return [];
  const blocks = [];
  const lines = content.split('\n');
  let inCodeBlock = false;
  let codeLang = '';
  let codeBuffer = [];
  let textBuffer = [];

  const flushTextBuffer = () => {
    if (textBuffer.length > 0) {
      blocks.push({ type: 'text', content: textBuffer.join('\n') });
      textBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // Closing code block
        blocks.push({
          type: 'code',
          language: codeLang,
          content: codeBuffer.join('\n')
        });
        codeBuffer = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        // Opening code block
        flushTextBuffer();
        codeLang = line.trim().replace(/^```/, '').trim();
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
    } else {
      textBuffer.push(line);
    }
  }

  // Handle unclosed code block or trailing text
  if (inCodeBlock && codeBuffer.length > 0) {
    blocks.push({
      type: 'code',
      language: codeLang,
      content: codeBuffer.join('\n')
    });
  } else {
    flushTextBuffer();
  }

  return blocks;
}

/**
 * Main Full-Featured Markdown Renderer Component
 */
export const MarkdownRenderer = memo(({ content = '' }) => {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  if (!content) return null;

  return (
    <div className="space-y-3 text-sm leading-relaxed select-text">
      {blocks.map((block, bIdx) => {
        if (block.type === 'code') {
          return (
            <CodeBlock
              key={bIdx}
              language={block.language}
              code={block.content}
            />
          );
        }

        return (
          <TextBlockRenderer
            key={bIdx}
            text={block.content}
          />
        );
      })}
    </div>
  );
});

/**
 * Helper to parse text lines into structured sections
 */
function parseTextSections(text = '') {
  const sections = [];
  const lines = text.split('\n');

  let currentList = null; // { type: 'ul' | 'ol', items: [] }
  let currentTable = null; // { headers: [], rows: [] }
  let currentParagraph = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      sections.push({
        type: 'paragraph',
        content: currentParagraph.join('\n')
      });
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList) {
      sections.push(currentList);
      currentList = null;
    }
  };

  const flushTable = () => {
    if (currentTable) {
      sections.push({ type: 'table', ...currentTable });
      currentTable = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Blank line -> Flush everything
    if (!line) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    // Markdown Table Line (| col | col |)
    if (line.startsWith('|') && line.endsWith('|')) {
      flushParagraph();
      flushList();

      const cells = line
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());

      // Check if it's a separator line (e.g. |---|---|)
      const isSeparator = cells.every((c) => /^:?-+:?$/.test(c));

      if (isSeparator) {
        continue;
      }

      if (!currentTable) {
        currentTable = { headers: cells, rows: [] };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // Horizontal Rule (---, ***, ___)
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(line)) {
      flushParagraph();
      flushList();
      sections.push({ type: 'hr' });
      continue;
    }

    // Headings (#, ##, ###, ####, #####)
    const headerMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      flushParagraph();
      flushList();
      sections.push({
        type: 'header',
        level: headerMatch[1].length,
        text: headerMatch[2]
      });
      continue;
    }

    // Blockquotes (> Quote)
    if (line.startsWith('>')) {
      flushParagraph();
      flushList();
      sections.push({
        type: 'blockquote',
        text: line.replace(/^>\s*/, '')
      });
      continue;
    }

    // Unordered list items (*, -, •)
    const ulMatch = line.match(/^[\*\-•]\s+(.*)$/);
    if (ulMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(ulMatch[1]);
      continue;
    }

    // Ordered list items (1., 2., etc.)
    const olMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(olMatch[2]);
      continue;
    }

    // Otherwise standard paragraph line
    flushList();
    currentParagraph.push(rawLine);
  }

  flushParagraph();
  flushList();
  flushTable();

  return sections;
}

/**
 * Parses and renders text blocks (Headers, Lists, Tables, Blockquotes, Paragraphs)
 */
const TextBlockRenderer = memo(({ text = '' }) => {
  const sections = useMemo(() => parseTextSections(text), [text]);

  return (
    <div className="space-y-2">
      {sections.map((section, sIdx) => {
        // Headers
        if (section.type === 'header') {
          const Tag = `h${Math.min(section.level + 1, 6)}`;
          const sizeClasses = {
            1: 'text-base sm:text-lg font-bold text-slate-950 dark:text-white mt-3 mb-1 border-b border-slate-200 dark:border-dark-border pb-1',
            2: 'text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-2.5 mb-1',
            3: 'text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mt-2 mb-0.5',
            4: 'text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1.5 mb-0.5'
          };

          return (
            <Tag key={sIdx} className={sizeClasses[section.level] || sizeClasses[3]}>
              {renderInlineMarkdown(section.text)}
            </Tag>
          );
        }

        // Horizontal Rule
        if (section.type === 'hr') {
          return (
            <hr key={sIdx} className="my-3 border-slate-200 dark:border-dark-border" />
          );
        }

        // Blockquotes
        if (section.type === 'blockquote') {
          return (
            <blockquote
              key={sIdx}
              className="pl-3.5 py-1.5 my-2 border-l-2 border-brand-500 bg-brand-50/40 dark:bg-brand-500/10 rounded-r-lg text-slate-700 dark:text-slate-300 text-xs italic"
            >
              {renderInlineMarkdown(section.text)}
            </blockquote>
          );
        }

        // Unordered List
        if (section.type === 'ul') {
          return (
            <ul key={sIdx} className="space-y-1 my-2 pl-1">
              {section.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2 text-slate-700 dark:text-slate-200 text-xs sm:text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                  <span className="flex-1 leading-relaxed">{renderInlineMarkdown(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        // Ordered List
        if (section.type === 'ol') {
          return (
            <ol key={sIdx} className="space-y-1 my-2 pl-1">
              {section.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2 text-slate-700 dark:text-slate-200 text-xs sm:text-sm">
                  <span className="font-mono text-[11px] font-bold text-brand-600 dark:text-brand-400 mt-0.5 shrink-0">
                    {iIdx + 1}.
                  </span>
                  <span className="flex-1 leading-relaxed">{renderInlineMarkdown(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        // Tables
        if (section.type === 'table') {
          return (
            <div key={sIdx} className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-border shadow-2xs">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-dark-border text-xs">
                {section.headers && section.headers.length > 0 && (
                  <thead className="bg-slate-50 dark:bg-dark-card font-semibold text-slate-800 dark:text-slate-200">
                    <tr>
                      {section.headers.map((h, hIdx) => (
                        <th key={hIdx} className="px-3 py-2 text-left tracking-tight">
                          {renderInlineMarkdown(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody className="divide-y divide-slate-200 dark:divide-dark-border bg-white dark:bg-dark-surface">
                  {section.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 dark:hover:bg-dark-card/50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {renderInlineMarkdown(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // Paragraph
        if (section.type === 'paragraph') {
          const linesInPara = section.content.split('\n');
          return (
            <p key={sIdx} className="leading-relaxed text-slate-800 dark:text-slate-100 text-xs sm:text-sm">
              {linesInPara.map((line, lIdx) => (
                <React.Fragment key={lIdx}>
                  {lIdx > 0 && <br />}
                  {renderInlineMarkdown(line)}
                </React.Fragment>
              ))}
            </p>
          );
        }

        return null;
      })}
    </div>
  );
});

export default MarkdownRenderer;
