import { request } from './api';

/**
 * Fetch all installed page builder sections for a site's target theme.
 * GET /api/v1/sites/{site_id}/sections
 *
 * @param {string} siteId - Target WordPress site ID
 * @param {Object} [options]
 * @param {boolean} [options.includeContent=true] - Whether to embed full raw file content in response
 * @param {string|null} [options.theme=null] - Optional theme filter (defaults to active target theme)
 * @returns {Promise<{ site_id: string, theme: string, total_sections: number, sections: Array }>}
 */
export async function fetchSiteSections(siteId, { includeContent = true, theme = null } = {}) {
  if (!siteId) throw new Error('Site ID is required to fetch sections');

  const queryParams = new URLSearchParams();
  queryParams.append('include_content', includeContent ? 'true' : 'false');
  if (theme) {
    queryParams.append('theme', theme);
  }

  const endpoint = `/sites/${siteId}/sections?${queryParams.toString()}`;
  return await request(endpoint, { method: 'GET' });
}

/**
 * Safely delete a section from the remote WordPress theme.
 * DELETE /api/v1/sites/{site_id}/sections/{section_slug}
 *
 * @param {string} siteId - Target WordPress site ID
 * @param {string} sectionSlug - Slug of the section to delete (e.g., 'hero-banner')
 * @param {Object} [options]
 * @param {boolean} [options.backup=true] - Whether to snapshot a safety backup before deletion
 * @returns {Promise<{ site_id: string, section_slug: string, deleted_files: string[], page_builder_updated: boolean, backup_job_id: string, status: string, message: string }>}
 */
export async function deleteSiteSection(siteId, sectionSlug, { backup = true } = {}) {
  if (!siteId) throw new Error('Site ID is required to delete section');
  if (!sectionSlug || !sectionSlug.trim()) throw new Error('Section slug is required to delete section');

  const queryParams = new URLSearchParams();
  queryParams.append('backup', backup ? 'true' : 'false');

  const endpoint = `/sites/${siteId}/sections/${encodeURIComponent(sectionSlug.trim())}?${queryParams.toString()}`;
  return await request(endpoint, { method: 'DELETE' });
}

export const sectionsApi = {
  fetchSiteSections,
  deleteSiteSection
};

export default sectionsApi;
