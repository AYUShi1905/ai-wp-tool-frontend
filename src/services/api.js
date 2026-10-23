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
      let errorMessage = '';
      if (typeof data?.detail === 'string') {
        errorMessage = data.detail;
      } else if (Array.isArray(data?.detail)) {
        errorMessage = data.detail.map((e) => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg || e.message || JSON.stringify(e)}`).join(', ');
      } else if (data?.detail && typeof data.detail === 'object') {
        errorMessage = data.detail.message || JSON.stringify(data.detail);
      } else if (data?.message) {
        errorMessage = data.message;
      } else {
        const fallbackText = response.statusText || 
          (response.status === 502 ? 'Bad Gateway' :
           response.status === 504 ? 'Gateway Timeout' :
           response.status === 500 ? 'Internal Server Error' :
           response.status === 404 ? 'Resource Not Found' :
           response.status === 401 ? 'Unauthorized Session' :
           response.status === 403 ? 'Forbidden' : 'Request Failed');
        errorMessage = `HTTP Error ${response.status}: ${fallbackText}`;
      }

      const error = new Error(errorMessage);
      error.code = data?.code || (
        response.status === 401 ? 'AUTHENTICATION_FAILED' :
        response.status === 403 ? 'PERMISSION_DENIED' :
        response.status === 404 ? 'SITE_NOT_FOUND' :
        response.status === 405 ? 'METHOD_NOT_ALLOWED' :
        response.status === 422 ? 'UNPROCESSABLE_CONTENT' :
        response.status === 429 ? 'RATE_LIMIT_EXCEEDED' :
        response.status === 502 ? 'REMOTE_CONNECTION_ERROR' :
        response.status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN_ERROR'
      );
      error.status = response.status;
      error.data = data;
      error.raw = data;

      if (response.status === 401 && !cleanEndpoint.startsWith('/auth/login') && !cleanEndpoint.startsWith('/auth/register')) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail: { message: errorMessage, code: error.code } }));
        }
      }

      throw error;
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

export function handleApiError(err, showToast, navigate) {
  switch (err?.code) {
    case 'AUTHENTICATION_FAILED':
    case 'UNAUTHORIZED':
      if (showToast) showToast('Your session has expired. Please log in again.', 'warning');
      localStorage.removeItem('access_token');
      if (navigate) navigate('/login');
      break;

    case 'SSH_AUTH_FAILED':
    case 'FTP_AUTH_FAILED':
      if (showToast) showToast('Server authentication failed: check your username and password/SSH key.', 'error');
      break;

    case 'SSH_CONNECTION_FAILED':
    case 'FTP_CONNECTION_FAILED':
    case 'REMOTE_CONNECTION_ERROR':
      if (showToast) showToast('Could not reach remote server. Verify IP, port, and firewall rules.', 'error');
      break;

    case 'SITE_NOT_FOUND':
      if (showToast) showToast('WordPress site not found or access unlinked.', 'error');
      if (navigate) navigate('/sites');
      break;

    case 'THREAD_NOT_FOUND':
      if (showToast) showToast('Conversation thread has expired or was removed.', 'info');
      break;

    case 'RESOURCE_CONFLICT':
      if (showToast) showToast(err.message || 'Resource conflict encountered.', 'warning');
      break;

    case 'UNPROCESSABLE_CONTENT':
      if (showToast) showToast(`Invalid input: ${err.message}`, 'error');
      break;

    default:
      if (showToast) showToast(err?.message || 'An unexpected error occurred.', 'error');
  }
}

export default {
  baseUrl: API_BASE_URL,
  getAuthHeaders,
  request,
  handleApiError
};
