'use client';

/** fetch() for the admin API: returns JSON, throws an Error with .status on failure. */
export async function api(url, options = {}) {
  const init = { ...options, headers: { ...(options.headers || {}) } };
  if (options.json !== undefined) {
    init.method = init.method || 'POST';
    init.body = JSON.stringify(options.json);
    init.headers['Content-Type'] = 'application/json';
    delete init.json;
  }
  let res;
  try {
    res = await fetch(url, { cache: 'no-store', ...init });
  } catch {
    const e = new Error('Could not reach the server. Check your internet connection and try again.');
    e.status = 0;
    throw e;
  }
  let data = null;
  try { data = await res.json(); } catch {}
  if (res.status === 401 && typeof window !== 'undefined' && !url.includes('/api/admin/login')) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  if (!res.ok) {
    const e = new Error(data?.error || `Something went wrong (error ${res.status}).`);
    e.status = res.status;
    throw e;
  }
  return data;
}

/** URL to preview a file: fresh uploads go through the admin until the site redeploys. */
export function previewUrl(path) {
  if (!path) return '';
  if (path.startsWith('/uploads/')) return `/api/admin/file?path=${encodeURIComponent(path)}`;
  return path;
}

export function formatDate(value) {
  if (!value) return '';
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export const today = () => new Date().toISOString().slice(0, 10);
