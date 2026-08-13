import { request } from './api';

export const siteService = {
  // Step 1: POST /api/v1/sites/discover-projects
  discoverProjects: async ({ host, username, password, ssh_key, port }) => {
    return await request('/sites/discover-projects', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null
      })
    });
  },

  // Step 2: POST /api/v1/sites/discover-themes
  discoverThemes: async ({ host, username, password, ssh_key, port, wp_root_path }) => {
    return await request('/sites/discover-themes', {
      method: 'POST',
      body: JSON.stringify({
        host,
        username,
        password: password || null,
        ssh_key: ssh_key || null,
        port: port ? Number(port) : null,
        wp_root_path
      })
    });
  },

  // Step 3: POST /api/v1/sites
  createSite: async ({ host, username, password, ssh_key, port, wp_root_path, target_theme, name, url }) => {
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
        url: url || null
      })
    });
  },

  // GET /api/v1/sites
  getSites: async () => {
    return await request('/sites', { method: 'GET' });
  },

  // GET /api/v1/sites/{site_id}
  getSiteById: async (siteId) => {
    return await request(`/sites/${siteId}`, { method: 'GET' });
  },

  // GET /api/v1/sites/{site_id}/themes
  getSiteThemes: async (siteId) => {
    return await request(`/sites/${siteId}/themes`, { method: 'GET' });
  },

  // PUT /api/v1/sites/{site_id}/target-theme
  setTargetTheme: async (siteId, targetTheme) => {
    return await request(`/sites/${siteId}/target-theme`, {
      method: 'PUT',
      body: JSON.stringify({ target_theme: targetTheme })
    });
  },

  // POST /api/v1/sites/{site_id}/test-connection
  testConnection: async (siteId) => {
    return await request(`/sites/${siteId}/test-connection`, { method: 'POST' });
  },

  // DELETE /api/v1/sites/{site_id}
  deleteSite: async (siteId) => {
    return await request(`/sites/${siteId}`, { method: 'DELETE' });
  }
};
