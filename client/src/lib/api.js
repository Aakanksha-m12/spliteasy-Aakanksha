import { clearSession, loadSession } from './session.js';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// AuthProvider registers a callback here. When a protected request answers 401,
// the api layer clears the stored token and tells the app to show the login screen.
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

async function request(path, { auth = true, ...options } = {}) {
  const config = { ...options };
  const headers = { ...(options.headers ?? {}) };

  if (config.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const session = auth ? loadSession() : null;
  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }
  if (Object.keys(headers).length) {
    config.headers = headers;
  }

  let response;
  try {
    response = await fetch(`${BASE}${path}`, config);
  } catch {
    throw new ApiError('Cannot reach the server. Is the API running?', 0);
  }

  const data = await response.json().catch(() => null);

  // The token we sent was rejected: expired, invalid or deleted account.
  // Clear it and let AuthProvider know → Protected routes bounce to /login.
  // Login/register pass auth:false, so a 401 there is just a form error, not a logout.
  if (response.status === 401 && session?.token) {
    clearSession();
    unauthorizedHandler?.();
    throw new ApiError(data?.error ?? 'Your session has expired. Please log in again.', 401);
  }

  if (!response.ok) {
    throw new ApiError(data?.error ?? `Request failed (${response.status}).`, response.status);
  }

  return data;
}

export const api = {
  auth: {
    register: (payload) =>
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        auth: false,
      }),
    login: (payload) =>
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        auth: false,
      }),
    me: () => request('/api/auth/me'),
    deleteMe: (password) =>
      request('/api/auth/me', { method: 'DELETE', body: JSON.stringify({ password }) }),
  },
  groups: {
    list: () => request('/api/groups'),
    create: (payload) =>
      request('/api/groups', { method: 'POST', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/groups/${id}`, { method: 'DELETE' }),
    addMember: (id, name) =>
      request(`/api/groups/${id}/members`, {
        method: 'POST',
        body: JSON.stringify({ name }),
      }),
    settlements: (groupId) => request(`/api/groups/${groupId}/settlements`),
    expenses: {
      list: (groupId) => request(`/api/groups/${groupId}/expenses`),
      create: (groupId, expense) =>
        request(`/api/groups/${groupId}/expenses`, {
          method: 'POST',
          body: JSON.stringify(expense),
        }),
      update: (groupId, id, patch) =>
        request(`/api/groups/${groupId}/expenses/${id}`, {
          method: 'PUT',
          body: JSON.stringify(patch),
        }),
      remove: (groupId, id) =>
        request(`/api/groups/${groupId}/expenses/${id}`, { method: 'DELETE' }),
    },
  },
};