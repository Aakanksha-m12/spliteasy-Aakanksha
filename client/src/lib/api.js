const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  const config = { ...options };

  if (config.body !== undefined) {
    config.headers = { 'Content-Type': 'application/json', ...(config.headers ?? {}) };
  }

  let response;
  try {
    response = await fetch(`${BASE}${path}`, config);
  } catch {
    throw new ApiError('Cannot reach the server. Is the API running?', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(data?.error ?? `Request failed (${response.status}).`, response.status);
  }

  return data;
}

export const api = {
  people: {
    list: () => request('/api/people'),
    create: (name) => request('/api/people', { method: 'POST', body: JSON.stringify({ name }) }),
    remove: (id) => request(`/api/people/${id}`, { method: 'DELETE' }),
  },
  expenses: {
    list: () => request('/api/expenses'),
    create: (expense) => request('/api/expenses', { method: 'POST', body: JSON.stringify(expense) }),
    update: (id, expense) =>
      request(`/api/expenses/${id}`, { method: 'PUT', body: JSON.stringify(expense) }),
    remove: (id) => request(`/api/expenses/${id}`, { method: 'DELETE' }),
  },
};