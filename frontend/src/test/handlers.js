// @ts-check
import { http, HttpResponse } from 'msw';

export const USER = { id: 1, username: 'alice', email: 'alice@example.com' };

/** Per-test request log and call counters; reset in setup afterEach. */
export const calls = { csrf: 0, login: 0, logout: 0, me: 0, log: /** @type {string[]} */ ([]) };
export function resetCalls() {
  calls.csrf = calls.login = calls.logout = calls.me = 0;
  calls.log = [];
}

/** Mutable server-side state tests can flip. */
export const backend = { sessionActive: false, rotateOnLogin: false };
export function resetBackend() {
  backend.sessionActive = false;
  backend.rotateOnLogin = false;
}

export const detailMissing = { detail: 'Authentication credentials were not provided.' };

export const handlers = [
  http.get('/api/auth/csrf/', () => {
    calls.csrf++;
    calls.log.push('csrf');
    document.cookie = 'csrftoken=tok1; path=/';
    return HttpResponse.json({});
  }),
  http.post('/api/auth/login/', async ({ request }) => {
    calls.login++;
    calls.log.push('login');
    const body = /** @type {any} */ (await request.json());
    if (body.username === USER.username && body.password === 'secret') {
      backend.sessionActive = true;
      if (backend.rotateOnLogin) document.cookie = 'csrftoken=tok2; path=/';
      return HttpResponse.json(USER);
    }
    return HttpResponse.json({ detail: 'Invalid username or password.' }, { status: 400 });
  }),
  http.post('/api/auth/logout/', () => {
    calls.logout++;
    calls.log.push('logout');
    backend.sessionActive = false;
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/auth/me/', () => {
    calls.me++;
    calls.log.push('me');
    if (backend.sessionActive) return HttpResponse.json(USER);
    return HttpResponse.json(detailMissing, { status: 403 });
  }),
];
