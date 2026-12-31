// @ts-check
// Thin same-origin fetch wrapper: relative URLs, session cookie, CSRF header.

export class ApiNetworkError extends Error {
  /** @param {string} [message] */
  constructor(message = 'Network request failed') {
    super(message);
    this.name = 'ApiNetworkError';
  }
}

const CSRF_COOKIE = 'csrftoken';
const CSRF_HEADER = 'X-CSRFToken';

/**
 * @param {string} name
 * @returns {string | null}
 */
export function readCookie(name) {
  for (const part of document.cookie.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

/** @returns {Promise<string>} the csrf token, fetching it once if the cookie is absent. */
async function ensureCsrf() {
  let token = readCookie(CSRF_COOKIE);
  if (token) return token;
  try {
    await fetch('/api/auth/csrf/', { method: 'GET', credentials: 'same-origin' });
  } catch {
    throw new ApiNetworkError('Could not fetch CSRF token');
  }
  token = readCookie(CSRF_COOKIE);
  if (!token) throw new ApiNetworkError('No CSRF cookie after csrf fetch');
  return token;
}

/**
 * @param {string} method
 * @param {string} path relative, e.g. /api/auth/me/
 * @param {unknown} [body]
 * @returns {Promise<{status: number, data: any}>}
 */
export async function request(method, path, body) {
  /** @type {Record<string, string>} */
  const headers = {};
  const unsafe = method !== 'GET' && method !== 'HEAD';
  if (unsafe) {
    headers[CSRF_HEADER] = await ensureCsrf();
    headers['Content-Type'] = 'application/json';
  }
  /** @type {RequestInit} */
  const init = { method, credentials: 'same-origin', headers };
  if (body !== undefined) init.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiNetworkError();
  }
  let data = null;
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  return { status: res.status, data };
}
