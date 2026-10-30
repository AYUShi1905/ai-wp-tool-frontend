/**
 * Centralized Date & Time Utility
 * Standardizes date and time formatting across Chat, Backups, Profile, and Sidebar.
 */

/**
 * Normalizes and parses various date inputs into a valid Date object.
 * Handles ISO strings with/without Z, UNIX timestamps in ms or seconds, and Date objects.
 *
 * @param {string|number|Date} input
 * @returns {Date|null} Valid Date object or null if invalid
 */
export const parseDate = (input) => {
  if (!input) return null;
  if (input instanceof Date) {
    return isNaN(input.getTime()) ? null : input;
  }

  try {
    let normalized = input;
    if (typeof input === 'string') {
      const trimmed = input.trim();
      // If it looks like a formatted time only (e.g. "10:24 AM"), return null so fallback logic applies
      if (/^\d{1,2}:\d{2}(\s*(AM|PM))?$/i.test(trimmed)) {
        return null;
      }
      // If ISO string without explicit timezone offset (e.g. 2026-08-26T04:51:22), treat as UTC
      if (trimmed.includes('T') && !trimmed.endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(trimmed)) {
        normalized = `${trimmed}Z`;
      }
    } else if (typeof input === 'number') {
      // If unix timestamp in seconds (10 digits), convert to ms
      if (input < 1e11) {
        normalized = input * 1000;
      }
    }

    const date = new Date(normalized);
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
};

/**
 * Formats a time string in standard 12-hour AM/PM format (e.g., "10:24 AM").
 * If the input is already a formatted time (e.g. "10:24 AM"), it is sanitized and returned.
 *
 * @param {string|number|Date} dateInput
 * @returns {string} Formatted time string
 */
export const formatTime = (dateInput = new Date()) => {
  if (typeof dateInput === 'string' && /^\d{1,2}:\d{2}\s*(AM|PM)$/i.test(dateInput.trim())) {
    return dateInput.trim().toUpperCase();
  }
  const date = parseDate(dateInput) || new Date();
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

/**
 * Formats a date string in consistent UK/International format (e.g., "27 Oct 2026").
 *
 * @param {string|number|Date} dateInput
 * @param {Object} [options]
 * @param {boolean} [options.fullMonth=false] - Whether to use full month name ("October" vs "Oct")
 * @returns {string} Formatted date string
 */
export const formatDate = (dateInput, { fullMonth = false } = {}) => {
  const date = parseDate(dateInput);
  if (!date) return dateInput ? String(dateInput) : 'N/A';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: fullMonth ? 'long' : 'short',
    year: 'numeric'
  }).format(date);
};

/**
 * Formats a full date and time string (e.g., "27 Oct 2026, 10:20 AM").
 * Used for backups, version history, audit logs, and deployment records.
 *
 * @param {string|number|Date} dateInput
 * @returns {string} Formatted date & time string
 */
export const formatDateTime = (dateInput) => {
  const date = parseDate(dateInput);
  if (!date) return dateInput ? String(dateInput) : 'N/A';

  const formatted = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);

  return formatted.replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
};

/**
 * Formats a smart contextual timestamp for thread lists and sidebars:
 * - Today: "10:24 AM"
 * - Yesterday: "Yesterday, 10:24 AM"
 * - Same year: "27 Oct, 10:24 AM"
 * - Older years: "27 Oct 2025"
 *
 * @param {string|number|Date} dateInput
 * @returns {string}
 */
export const formatSmartTimestamp = (dateInput) => {
  if (!dateInput) return 'Recent';
  if (typeof dateInput === 'string' && /^(just now|recent|today)$/i.test(dateInput.trim())) {
    return dateInput.trim();
  }

  const date = parseDate(dateInput);
  if (!date) return String(dateInput);

  const now = new Date();
  const isSameDay = 
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isSameDay) {
    return formatTime(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = 
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return `Yesterday, ${formatTime(date)}`;
  }

  const isSameYear = date.getFullYear() === now.getFullYear();
  if (isSameYear) {
    const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date);
    return `${dayMonth}, ${formatTime(date)}`;
  }

  return formatDate(date);
};
