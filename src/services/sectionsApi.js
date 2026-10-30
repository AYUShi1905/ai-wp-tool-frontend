import { siteService } from './siteService';

/**
 * Re-export section management APIs from canonical siteService to eliminate duplicate endpoint logic.
 */

/**
 * Fetch all installed page builder sections for a site's target theme.
 * Delegates to siteService.getSiteSections.
 * GET /api/v1/sites/{site_id}/sections
 *
 * @param {string} siteId - Target WordPress site ID
 * @param {Object} [options]
 * @param {boolean} [options.includeContent=true] - Whether to embed full raw file content in response
 * @param {string|null} [options.theme=null] - Optional theme filter (defaults to active target theme)
 * @returns {Promise<{ site_id: string, theme: string, total_sections: number, sections: Array }>}
 */
export async function fetchSiteSections(siteId, options) {
  return await siteService.getSiteSections(siteId, options);
}

/**
 * Safely delete a section from the remote WordPress theme.
 * Delegates to siteService.deleteSiteSection.
 * DELETE /api/v1/sites/{site_id}/sections/{section_slug}
 *
 * @param {string} siteId - Target WordPress site ID
 * @param {string} sectionSlug - Slug of the section to delete (e.g., 'hero-banner')
 * @param {Object} [options]
 * @param {boolean} [options.backup=true] - Whether to snapshot a safety backup before deletion
 * @returns {Promise<{ site_id: string, section_slug: string, deleted_files: string[], page_builder_updated: boolean, backup_job_id: string, status: string, message: string }>}
 */
export async function deleteSiteSection(siteId, sectionSlug, options) {
  return await siteService.deleteSiteSection(siteId, sectionSlug, options);
}

export const sectionsApi = {
  fetchSiteSections,
  deleteSiteSection
};

export default sectionsApi;
