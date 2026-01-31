const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function handleResponse(res) {
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || 'Request failed' };
  }
  if (!res.ok) {
    const msg = (data && (data.error || data.detail || data.message)) || 'Request failed';
    const err = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    err.status = res.status;
    err.data = data || {};
    throw err;
  }
  return data;
}

function wrap(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e.message && e.status !== undefined) throw e; // already our error
      const err = new Error(e.message || 'Network error. Is the backend running on port 8000?');
      err.data = { detail: err.message };
      throw err;
    }
  };
}

export const api = {
  get: wrap(async (path) => {
    const res = await fetch(`${API_BASE}${path}`);
    return handleResponse(res);
  }),
  post: wrap(async (path, body) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  }),
  put: wrap(async (path, body) => {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  }),
  delete: wrap(async (path) => {
    const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
    if (res.status === 204) return null;
    return handleResponse(res);
  }),
};
