import axios from 'axios';

const ACCESS_KEY = 'notes_access_token';
const REFRESH_KEY = 'notes_refresh_token';

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);
export const setTokens = ({ accessToken, refreshToken } = {}) => {
  if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
};
export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

const BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;
const waiters = []; 

function flushWaiters(error, accessToken) {
  const list = waiters.splice(0, waiters.length);
  list.forEach((w) => (error ? w.reject(error) : w.resolve(accessToken)));
}

async function performRefresh() {
  try {
    const rt = getRefreshToken();
    if (!rt) throw new Error('no refresh token');
    const { data } = await axios.post(
      `${BASE}/auth/refresh`,
      { refreshToken: rt },
      { timeout: 10_000 }
    );
    if (!data?.success || !data?.data?.accessToken) throw new Error('bad refresh response');
    setTokens({ accessToken: data.data.accessToken, refreshToken: data.data.refreshToken });
    flushWaiters(null, data.data.accessToken);
    return data.data.accessToken;
  } catch (err) {
    flushWaiters(err, null);
    clearTokens();
    window.dispatchEvent(new CustomEvent('auth:expired'));
    throw err;
  } finally {
    refreshing = null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;

    if (status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    if (refreshing) {
      try {
        const newToken = await new Promise((resolve, reject) => {
          waiters.push({ resolve, reject });
        });
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    refreshing = performRefresh();
    try {
      const newToken = await refreshing;
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch (err) {
      return Promise.reject(err);
    }
  }
);

export default api;