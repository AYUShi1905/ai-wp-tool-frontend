import { request } from './api';

export const authService = {
  // POST /api/v1/auth/register
  register: async ({ full_name, email, password, company_name, phone_number }) => {
    return await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name,
        email,
        password,
        company_name: company_name || null,
        phone_number: phone_number || null
      })
    });
  },

  // POST /api/v1/auth/login
  login: async ({ email, password }) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data?.access_token) {
      localStorage.setItem('access_token', data.access_token);
    }
    return data;
  },

  // GET /api/v1/auth/me
  getCurrentUser: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return null;
    return await request('/auth/me', { method: 'GET' });
  },

  // PUT /api/v1/auth/me
  updateProfile: async ({ full_name, company_name, phone_number, password }) => {
    const body = {};
    if (full_name !== undefined) body.full_name = full_name || null;
    if (company_name !== undefined) body.company_name = company_name || null;
    if (phone_number !== undefined) body.phone_number = phone_number || null;
    if (password && password.trim()) body.password = password.trim();

    return await request('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  logout: () => {
    localStorage.removeItem('access_token');
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('disconnected_site_ids') || key.startsWith('theme_warning_ack_'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      sessionStorage.removeItem('add_site_wizard_draft');
    } catch (e) {}
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
  }
};

