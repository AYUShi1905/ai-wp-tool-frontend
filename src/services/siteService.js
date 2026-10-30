import { request } from './api';

export const siteService = {
  // Step 1: POST /api/v1/sites/discover-projects
  discoverProjects: async ({ host, username, password, ssh_key, port, url }) => {
    return await request('/sites/discover-projects', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null,
        url: url || null
      })
    });
  },

  // Step 2: POST /api/v1/sites/discover-themes
  discoverThemes: async ({ host, username, password, ssh_key, port, wp_root_path, url }) => {
    return await request('/sites/discover-themes', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null,
        wp_root_path,
        url: url || null
      })
    });
  },

  // Step 2.5: POST /api/v1/sites/setup-acf-pro
  setupAcfPro: async ({ host, username, password, ssh_key, port, wp_root_path, url, license_key }) => {
    if (!url || !url.trim() || url.trim().length < 4) {
      throw new Error('A valid public site URL (e.g. https://example.com) is required to activate ACF Pro.');
    }
    if (!license_key || !license_key.trim() || license_key.trim().length < 10) {
      throw new Error("A valid ACF Pro license key (min 10 characters) is required to install and activate ACF Pro.");
    }
    return await request('/sites/setup-acf-pro', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null,
        wp_root_path,
        url: url.trim(),
        license_key: license_key.trim()
      })
    });
  },

  // Step 3: POST /api/v1/sites
  createSite: async ({ host, username, password, ssh_key, port, wp_root_path, target_theme, name, url, acf_license_key }) => {
    return await request('/sites', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null,
        wp_root_path,
        target_theme: target_theme || null,
        name: name || null,
        url: url || null,
        acf_license_key: acf_license_key ? acf_license_key.trim() : null
      })
    });
  },

  // GET /api/v1/sites
  getSites: async () => {
    return await request('/sites', { method: 'GET' });
  },

  // GET /api/v1/sites/{site_id}
  getSiteById: async (siteId) => {
    if (!siteId) return null;
    return await request(`/sites/${siteId}`, { method: 'GET' });
  },

  // PUT /api/v1/sites/{site_id}
  updateSite: async (siteId, siteData) => {
    if (!siteId) throw new Error("Site ID is required for update");
    return await request(`/sites/${siteId}`, {
      method: 'PUT',
      body: JSON.stringify(siteData)
    });
  },

  // GET /api/v1/sites/{site_id}/discover-projects
  discoverProjectsForSite: async (siteId) => {
    if (!siteId) return { discovered_projects: [] };
    try {
      return await request(`/sites/${siteId}/discover-projects`, { method: 'GET' });
    } catch (err) {
      if (err.message?.includes('405') || err.message?.includes('Method Not Allowed')) {
        try {
          return await request(`/sites/${siteId}/discover-projects`, { method: 'POST' });
        } catch (fbErr) {
          console.warn('Fallback POST discover-projects failed:', fbErr.message);
          return { discovered_projects: [] };
        }
      }
      throw err;
    }
  },

  // GET /api/v1/sites/{site_id}/themes
  getSiteThemes: async (siteId) => {
    if (!siteId) return { themes: [] };
    return await request(`/sites/${siteId}/themes`, { method: 'GET' });
  },

  // PUT /api/v1/sites/{site_id}/target-theme
  setTargetTheme: async (siteId, targetTheme) => {
    if (!siteId) throw new Error("Site ID is required for target theme");
    return await request(`/sites/${siteId}/target-theme`, {
      method: 'PUT',
      body: JSON.stringify({ target_theme: targetTheme })
    });
  },

  // POST /api/v1/sites/{site_id}/test-connection
  testConnection: async (siteId) => {
    if (!siteId) throw new Error("Site ID is required for test connection");
    return await request(`/sites/${siteId}/test-connection`, { method: 'POST' });
  },

  // POST /api/v1/sites/{site_id}/disconnect
  disconnectSite: async (siteId) => {
    if (!siteId) throw new Error("Site ID is required to disconnect site");
    return await request(`/sites/${siteId}/disconnect`, { method: 'POST' });
  },

  // DELETE /api/v1/sites/{site_id}
  deleteSite: async (siteId) => {
    if (!siteId) return null;
    return await request(`/sites/${siteId}`, { method: 'DELETE' });
  },

  // GET /api/v1/sites/{site_id}/backups
  getSiteBackups: async (siteId, { jobId, limit = 50, includeDiff = true } = {}) => {
    if (!siteId) return [];
    const params = new URLSearchParams();
    if (jobId) params.append('job_id', jobId);
    if (limit) params.append('limit', limit);
    if (includeDiff === false) params.append('include_diff', 'false');
    const queryString = params.toString();
    const endpoint = `/sites/${siteId}/backups${queryString ? `?${queryString}` : ''}`;
    return await request(endpoint, { method: 'GET' });
  },

  // GET /api/v1/sites/{site_id}/backups?job_id={job_id} to fetch specific batch diffs on demand
  getBatchBackupDiff: async (siteId, jobId) => {
    if (!siteId || !jobId) return [];
    return await siteService.getSiteBackups(siteId, { jobId, limit: 50, includeDiff: true });
  },

  // POST /api/v1/sites/{site_id}/backups/{job_id}/rollback
  rollbackBackupBatch: async (siteId, jobId) => {
    if (!siteId) throw new Error("Site ID is required for rollback");
    if (!jobId) throw new Error("Job ID is required for rollback");
    return await request(`/sites/${siteId}/backups/${jobId}/rollback`, {
      method: 'POST'
    });
  },

  // GET /api/v1/sites/{site_id}/sections
  getSiteSections: async (siteId, { includeContent = true, theme = null } = {}) => {
    if (!siteId) throw new Error("Site ID is required to fetch sections");
    const params = new URLSearchParams();
    params.append('include_content', includeContent ? 'true' : 'false');
    if (theme) params.append('theme', theme);
    const queryString = params.toString();
    return await request(`/sites/${siteId}/sections?${queryString}`, { method: 'GET' });
  },

  // Alias for getSiteSections for unified API client compatibility
  fetchSiteSections: async (siteId, options) => {
    return await siteService.getSiteSections(siteId, options);
  },

  // DELETE /api/v1/sites/{site_id}/sections/{section_slug}
  deleteSiteSection: async (siteId, sectionSlug, { backup = true } = {}) => {
    if (!siteId) throw new Error("Site ID is required to delete section");
    if (!sectionSlug || !sectionSlug.trim()) throw new Error("Section slug is required to delete section");
    const params = new URLSearchParams();
    params.append('backup', backup ? 'true' : 'false');
    const queryString = params.toString();
    return await request(`/sites/${siteId}/sections/${encodeURIComponent(sectionSlug.trim())}?${queryString}`, {
      method: 'DELETE'
    });
  }
};


