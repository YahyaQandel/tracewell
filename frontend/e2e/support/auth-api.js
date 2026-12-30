// @ts-check
/**
 * Mocked /api/auth/* endpoints for the browser suite. Per-test state lives in the
 * returned session object. Pass overrides to replace one endpoint's behaviour.
 */

export const USER = { id: 1, username: 'alice', email: 'alice@example.com' };
export const PASSWORD = 'secret';
export const CSRF_FIRST = 'tok1';
export const CSRF_ROTATED = 'tok2';

const ROUTES = {
  'GET /api/auth/csrf/': 'csrf',
  'GET /api/auth/me/': 'me',
  'POST /api/auth/login/': 'login',
  'POST /api/auth/logout/': 'logout',
};

/**
 * @param {import('@playwright/test').Route} route
 * @param {number} status
 * @param {unknown} body
 * @param {Record<string, string>} [headers]
 */
export function json(route, status, body, headers = {}) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body), headers });
}

/** Session expired or never signed in. Matches the backend 403 body. */
export const SESSION_MISSING = { detail: 'Authentication credentials were not provided.' };

/**
 * Successful login: marks the session signed in and rotates csrftoken like Django does.
 * @param {import('@playwright/test').Route} route
 * @param {Session} session
 * @param {typeof USER} [user]
 */
export function loginOk(route, session, user = USER) {
  session.signedIn = true;
  return json(route, 200, user, { 'set-cookie': `csrftoken=${CSRF_ROTATED}; Path=/` });
}

/** @typedef {{ name: string, headers: Record<string, string>, body: string | null }} Call */
/** @typedef {{ signedIn: boolean, calls: Call[], count: (name: string) => number, last: (name: string) => Call | undefined }} Session */
/** @typedef {(route: import('@playwright/test').Route, session: Session) => unknown} Handler */

/** @type {Record<string, Handler>} */
export const defaultHandlers = {
  csrf: (route) => json(route, 200, {}, { 'set-cookie': `csrftoken=${CSRF_FIRST}; Path=/` }),
  me: (route, session) => (session.signedIn ? json(route, 200, USER) : json(route, 403, SESSION_MISSING)),
  login: (route, session) => {
    const { username, password } = /** @type {{username: string, password: string}} */ (route.request().postDataJSON());
    if (username === USER.username && password === PASSWORD) return loginOk(route, session);
    return json(route, 400, { detail: 'Invalid username or password.' });
  },
  logout: (route, session) => {
    session.signedIn = false;
    return route.fulfill({ status: 204 });
  },
};

/**
 * Install the mocked auth API on a page. Fonts are aborted so text falls back to system fonts.
 * @param {import('@playwright/test').Page} page
 * @param {Partial<Record<keyof typeof defaultHandlers, Handler>>} [overrides]
 * @returns {Promise<Session>}
 */
export async function mockAuthApi(page, overrides = {}) {
  /** @type {Session} */
  const session = {
    signedIn: false,
    calls: [],
    count: (name) => session.calls.filter((c) => c.name === name).length,
    last: (name) => session.calls.filter((c) => c.name === name).at(-1),
  };
  const handlers = { ...defaultHandlers, ...overrides };

  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  await page.route('**/api/auth/**', async (route) => {
    const request = route.request();
    const name = ROUTES[`${request.method()} ${new URL(request.url()).pathname}`];
    if (!name) return route.fulfill({ status: 404 });
    session.calls.push({ name, headers: request.headers(), body: request.postData() });
    return handlers[name](route, session);
  });
  return session;
}

/**
 * A promise a test can hold open to keep a request in flight, then release.
 * @returns {{ ready: Promise<void>, release: () => void }}
 */
export function createGate() {
  /** @type {() => void} */
  let release = () => {};
  const ready = new Promise((resolve) => {
    release = () => resolve();
  });
  return { ready, release };
}
