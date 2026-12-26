import { localFallbackApi } from './localFallback.js';

const TOKEN_KEY = 'nextrole_jwt_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let backendMode = 'detecting'; // 'api' | 'static'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function callBackend(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const staticErr = new Error('No JSON backend detected');
    staticErr.isStaticHost = true;
    throw staticErr;
  }

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  backendMode = 'api';
  return data;
}

async function withFallback(path, options, fallbackFn) {
  if (backendMode === 'static') {
    return fallbackFn();
  }
  try {
    return await callBackend(path, options);
  } catch (err) {
    // Only switch to static browser storage when there is no backend server (e.g. GitHub Pages / Netlify)
    if (err.isStaticHost || err.name === 'TypeError') {
      backendMode = 'static';
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  health: () => withFallback('/api/health', {}, () => localFallbackApi.health()),
  demoSignIn: () =>
    withFallback('/api/auth/demo', { method: 'POST' }, () => localFallbackApi.demoSignIn()),
  login: (payload) =>
    withFallback('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }, () =>
      localFallbackApi.login(payload)
    ),
  register: (payload) =>
    withFallback('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }, () =>
      localFallbackApi.register(payload)
    ),
  me: () => withFallback('/api/auth/me', {}, () => localFallbackApi.me()),
  updateProfile: (payload) =>
    withFallback('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }, () =>
      localFallbackApi.updateProfile(payload)
    ),
  listJobs: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(`/api/jobs${suffix}`, {}, () => localFallbackApi.listJobs(params));
  },
  getStats: () => withFallback('/api/jobs/stats', {}, () => localFallbackApi.getStats()),
  createJob: (payload) =>
    withFallback('/api/jobs', { method: 'POST', body: JSON.stringify(payload) }, () =>
      localFallbackApi.createJob(payload)
    ),
  updateJob: (id, payload) =>
    withFallback(`/api/jobs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, () =>
      localFallbackApi.updateJob(id, payload)
    ),
  followUpJob: (id) =>
    withFallback(`/api/jobs/${id}/follow-up`, { method: 'POST' }, () =>
      localFallbackApi.followUpJob(id)
    ),
  deleteJob: (id) =>
    withFallback(`/api/jobs/${id}`, { method: 'DELETE' }, () => localFallbackApi.deleteJob(id)),
  resetDemoJobs: () =>
    withFallback('/api/jobs/reset-demo', { method: 'POST' }, () =>
      localFallbackApi.resetDemoJobs()
    ),
};
