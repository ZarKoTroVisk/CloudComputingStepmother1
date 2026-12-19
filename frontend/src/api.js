export const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export const BACKEND_UNREACHABLE_MSG = import.meta.env.DEV
  ? 'Could not reach Flask backend at http://localhost:5000. Run: python backend/app.py'
  : 'Could not reach the /api backend service. Please try again.';

export async function apiGet(path, params) {
  const query = params ? `?${new URLSearchParams(params).toString()}` : '';
  const res = await fetch(`${API_BASE}${path}${query}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function apiRequest(path, method, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}
