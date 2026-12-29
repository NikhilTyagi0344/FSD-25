import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 20000,
});

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

let csrfPromise = null;

export async function ensureCsrfToken() {
  const existing = readCookie('interntrack_csrf');
  if (existing) return existing;
  if (!csrfPromise) {
    csrfPromise = api
      .get('/auth/csrf-token')
      .then((res) => res.data?.csrfToken || readCookie('interntrack_csrf'))
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

// Attach CSRF token automatically on state-changing requests
api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    const token = readCookie('interntrack_csrf') || (await ensureCsrfToken());
    if (token) {
      config.headers['x-csrf-token'] = token;
    }
  }
  return config;
});

// Clear stale client session state if the server reports an expired session
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error?.response?.status === 401 &&
      !error.config?.url?.includes('/auth/login') &&
      !error.config?.url?.includes('/auth/me')
    ) {
      window.dispatchEvent(new CustomEvent('interntrack:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export default api;
