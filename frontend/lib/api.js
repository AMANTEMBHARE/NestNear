import { getCsrfToken } from './format.js';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

let accessToken = null;
let pendingRefresh = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function parse(res) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.message || 'Request failed');
    error.status = res.status;
    error.code = json.code;
    error.details = json.details;
    throw error;
  }
  return json;
}

export async function api(path, { method = 'GET', body, headers, retry = true } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(method !== 'GET' && method !== 'HEAD' ? { 'X-CSRF-Token': getCsrfToken() } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retry && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    const refreshed = await refreshSession();
    if (refreshed) return api(path, { method, body, headers, retry: false });
  }
  return parse(res);
}

export function refreshSession() {
  pendingRefresh ??= requestRefresh().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

async function requestRefresh() {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-CSRF-Token': getCsrfToken() },
  });
  if (!res.ok) {
    accessToken = null;
    return null;
  }
  const json = await res.json();
  accessToken = json.data?.accessToken || null;
  return json.data;
}

export async function uploadPhotos(listingId, files) {
  const form = new FormData();
  for (const file of files) form.append('photos', file);
  const res = await fetch(`${API_URL}/provider/listings/${listingId}/photos`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      'X-CSRF-Token': getCsrfToken(),
    },
    body: form,
  });
  return parse(res);
}

export { API_URL };
