import React from 'react';

/**
 * Splits a file path into directory and file name.
 * Example: 'template-parts/page-builder-testimonials.php'
 * -> { dir: 'template-parts/', fileName: 'page-builder-testimonials.php' }
 */
export const splitFilePath = (fullPath = '') => {
  if (!fullPath || typeof fullPath !== 'string') return { dir: '', fileName: '' };
  const lastSlashIndex = fullPath.lastIndexOf('/');
  if (lastSlashIndex === -1) {
    return { dir: '', fileName: fullPath };
  }
  return {
    dir: fullPath.slice(0, lastSlashIndex + 1),
    fileName: fullPath.slice(lastSlashIndex + 1)
  };
};

/**
 * FilePath Component
 * Fixes right-truncation UX issue where filenames get cut off by directory prefixes.
 * Prioritizes the filename in flex layout and truncates the directory path first.
 */
export const FilePath = ({
  path,
  className = '',
  dirClassName = 'text-slate-400 dark:text-slate-500',
  fileNameClassName = 'text-slate-700 dark:text-slate-300 font-medium',
  maxWidth = 'max-w-xs sm:max-w-md'
}) => {
  if (!path) return null;

  const { dir, fileName } = splitFilePath(path);

  return (
    <span 
      className={`inline-flex items-center font-mono text-[11px] min-w-0 ${maxWidth} ${className}`}
      title={path}
    >
      {dir && (
        <span className={`truncate shrink ${dirClassName}`}>
          {dir}
        </span>
      )}
      <span className={`shrink-0 max-w-[200px] sm:max-w-none truncate ${fileNameClassName}`}>
        {fileName}
      </span>
    </span>
  );
};

export default FilePath;
