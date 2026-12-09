// Admin sign-in: a signed, expiring cookie. Uses Web Crypto only, so the same
// code runs in middleware (edge runtime) and in API routes (Node).
//
// Environment:
//   ADMIN_USERS           "Name:password,Other Name:password2" (one per editor;
//                         the name is recorded on every change they publish)
//   ADMIN_PASSWORD        single shared password, used when ADMIN_USERS is unset
//   ADMIN_SESSION_SECRET  long random string that signs the cookie (required in
//                         production; generate with `openssl rand -hex 32`)

export const SESSION_COOKIE = 'nyati_admin';
export const SESSION_HOURS = 12;

const DEV_SECRET = 'dev-only-secret-not-for-production-use-0000';

function getSecret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== 'production') return DEV_SECRET;
  return null;
}

/** Why the admin cannot be used, or null if it is configured. */
export function configProblem() {
  if (!getSecret()) return 'ADMIN_SESSION_SECRET is not set (needs at least 32 characters).';
  if (getUsers().length === 0) return 'No admin users: set ADMIN_USERS or ADMIN_PASSWORD.';
  return null;
}

export function getUsers() {
  const raw = process.env.ADMIN_USERS;
  if (raw) {
    return raw
      .split(',')
      .map((pair) => {
        const i = pair.lastIndexOf(':');
        return i > 0 ? { name: pair.slice(0, i).trim(), password: pair.slice(i + 1).trim() } : null;
      })
      .filter((u) => u && u.name && u.password);
  }
  if (process.env.ADMIN_PASSWORD) return [{ name: 'Admin', password: process.env.ADMIN_PASSWORD }];
  return [];
}

const enc = new TextEncoder();

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromB64url = (s) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0))
  );

async function hmac(data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(getSecret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Constant-time string comparison. */
export function safeEqual(a = '', b = '') {
  const x = enc.encode(String(a));
  const y = enc.encode(String(b));
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i % (x.length || 1)] || 0) ^ (y[i % (y.length || 1)] || 0);
  return diff === 0;
}

/** The user whose name and password match, or null. Every user is checked. */
export function checkLogin(name, password) {
  let found = null;
  for (const u of getUsers()) {
    const ok = safeEqual(u.password, password) && (getUsers().length === 1 || safeEqual(u.name.toLowerCase(), String(name || '').trim().toLowerCase()));
    if (ok && !found) found = u;
  }
  return found;
}

export async function createSession(name) {
  const payload = b64url(enc.encode(JSON.stringify({ u: name, exp: Date.now() + SESSION_HOURS * 3600e3 })));
  return `${payload}.${await hmac(payload)}`;
}

/** The signed-in user's name, or null. */
export async function readSession(token) {
  if (!token || !getSecret()) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  if (!safeEqual(sig, await hmac(payload))) return null;
  try {
    const data = JSON.parse(fromB64url(payload));
    if (!data.exp || data.exp < Date.now()) return null;
    return data.u || null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: SESSION_HOURS * 3600,
});
