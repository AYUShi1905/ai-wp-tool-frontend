// API Client targeting backend URL from VITE_API_URL

const API_BASE_URL = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '');

export const getAuthHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('access_token');
  const headers = {
    'ngrok-skip-browser-warning': 'true',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

export const request = async (endpoint, options = {}) => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...getAuthHeaders(isMultipart),
    ...(options.headers || {})
  };

  if (isMultipart && headers['Content-Type']) {
    delete headers['Content-Type'];
  }

  const config = {
    ...options,
    headers,
    signal: options.signal
  };

  try {
    const response = await fetch(url, config);
    
    if (response.status === 204) return null;

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage = data?.detail || data?.message || `HTTP Error ${response.status}: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    console.error(`[API Error] ${options.method || 'GET'} ${url}:`, error.message);
    throw error;
  }
};

export default {
  baseUrl: API_BASE_URL,
  getAuthHeaders,
  request
};
