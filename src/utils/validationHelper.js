/**
 * Validates whether a given string is a valid public website URL or local development address.
 * Strictly allows only http: and https: protocols, disallowing javascript:, data:, file:, etc.
 * Supports modern ICANN TLDs (.digital, .technology, etc.), subdomains, and ports.
 *
 * @param {string} urlString
 * @returns {boolean}
 */
export const isValidSiteUrl = (urlString) => {
  if (!urlString || typeof urlString !== 'string') return false;
  const trimmed = urlString.trim();
  if (!trimmed) return false;

  // Allow local development targets
  if (trimmed.includes('localhost') || trimmed.includes('127.0.0.1')) {
    try {
      const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
      const parsed = new URL(withProtocol);
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);

    // Strictly enforce http or https
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;

    // Hostname must contain at least one dot (domain.tld) and no spaces
    const hostname = parsed.hostname;
    if (!hostname || !hostname.includes('.') || /\s/.test(hostname)) return false;

    // TLD must be at least 2 characters of valid domain chars
    const parts = hostname.split('.');
    const tld = parts[parts.length - 1];
    if (!tld || tld.length < 2 || !/^[a-z0-9-]+$/i.test(tld)) return false;

    return true;
  } catch {
    return false;
  }
};

/**
 * Generates a full /wp-admin dashboard URL from a raw site URL string.
 * Automatically ensures http/https scheme and trims trailing slashes.
 *
 * @param {string} rawUrl
 * @returns {string|null}
 */
export const getWpAdminUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes('localhost') || trimmed.includes('127.0.0.1')
        ? `http://${trimmed}`
        : `https://${trimmed}`;

    const parsed = new URL(withProtocol);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}/wp-admin`;
  } catch {
    return null;
  }
};

/**
 * Generates a full live public site URL from a raw site URL string.
 * Automatically ensures http/https scheme and trims trailing slashes.
 *
 * @param {string} rawUrl
 * @returns {string|null}
 */
export const getLiveSiteUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes('localhost') || trimmed.includes('127.0.0.1')
        ? `http://${trimmed}`
        : `https://${trimmed}`;

    const parsed = new URL(withProtocol);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return null;
  }
};
