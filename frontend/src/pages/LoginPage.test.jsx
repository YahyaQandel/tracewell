import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import { calls, backend } from '../test/handlers';
import { renderApp } from '../test/renderApp';

const user = () => userEvent.setup();
const username = () => screen.getByLabelText('Username');
const password = () => screen.getByLabelText('Password');
const submitBtn = () => screen.getByRole('button', { name: 'Sign in' });
const loginForm = async (route = '/') => {
  renderApp({ route });
  await screen.findByRole('heading', { name: 'Sign in' });
};
// The role=alert region is always mounted (empty) so wait for it to receive text.
const alertWithText = async () => {
  await waitFor(() => expect(screen.getByRole('alert')).not.toBeEmptyDOMElement());
  return screen.getByRole('alert');
};
const UNREACH = 'Cannot reach Tracewell. Check your connection and try again.';

describe('LoginPage: S1 sign in (AC1, AC2)', () => {
  it('AC1: signed-out visitor at / sees the form with username focused', async () => {
    await loginForm('/');
    expect(username()).toBeInTheDocument();
    expect(password()).toHaveAttribute('type', 'password');
    expect(submitBtn()).toBeInTheDocument();
    expect(username()).toHaveFocus();
    expect(username()).toHaveAttribute('autocomplete', 'username');
    expect(password()).toHaveAttribute('autocomplete', 'current-password');
  });

  it('AC2: Enter submits, POSTs credentials, lands on placeholder', async () => {
    let body = null;
    let credentials = null;
    server.use(http.post('/api/auth/login/', async ({ request }) => {
      body = await request.json();
      credentials = request.credentials;
      backend.sessionActive = true;
      return HttpResponse.json({ id: 1, username: 'alice', email: 'a@x.io' });
    }));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
    expect(screen.getByText('Signed in as alice')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(body).toEqual({ username: 'alice', password: 'secret' });
    expect(credentials).toBe('same-origin');
  });

  it('AC2: click submits', async () => {
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret');
    await u.click(submitBtn());
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
  });

  it('double Enter sends exactly one request and shows busy state', async () => {
    server.use(http.post('/api/auth/login/', async () => {
      calls.login++;
      await delay(80);
      return HttpResponse.json({ id: 1, username: 'alice', email: 'a@x.io' });
    }));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}{Enter}');
    await waitFor(() => expect(submitBtn()).toBeDisabled());
    expect(document.querySelector('form')).toHaveAttribute('aria-busy', 'true');
    expect(submitBtn().querySelector('.tw-statusicon')).not.toBeNull();
    expect(submitBtn()).toHaveTextContent('Sign in');
    await screen.findByText('You are logged in');
    expect(calls.login).toBe(1);
  });

  it('F1: signed-in visitor at /login is forwarded to the placeholder', async () => {
    backend.sessionActive = true;
    renderApp({ route: '/login' });
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
  });
});

describe('LoginPage: S2 failure feedback (AC3)', () => {
  it('invalid credentials: alert panel, stay, keep username, clear password, focus password', async () => {
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'wrong{Enter}');
    const alert = await alertWithText();
    expect(alert).toHaveTextContent('Invalid username or password.');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(username()).toHaveValue('alice');
    expect(password()).toHaveValue('');
    expect(password()).toHaveFocus();
    expect(submitBtn()).toBeEnabled();
    expect(username()).not.toHaveAttribute('aria-invalid');
  });

  it('panel sits above the fields', async () => {
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'wrong{Enter}');
    const alert = await alertWithText();
    expect(alert.compareDocumentPosition(username()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each([
    ['', 'secret', 'Enter a username.', 'Username'],
    ['   ', 'secret', 'Enter a username.', 'Username'],
    ['alice', '', 'Enter a password.', 'Password'],
  ])('empty field (%j, %j): no request, message, aria wiring, focus', async (uname, pw, msg, field) => {
    await loginForm();
    const u = user();
    if (uname) await u.type(username(), uname);
    if (pw) await u.type(password(), pw);
    await u.click(submitBtn());
    const alert = await alertWithText();
    expect(alert).toHaveTextContent(msg);
    const input = screen.getByLabelText(field);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', alert.id);
    expect(input).toHaveFocus();
    expect(calls.login).toBe(0);
  });

  it('both empty: combined message, both invalid, focus username, no request', async () => {
    await loginForm();
    await user().click(submitBtn());
    const alert = await alertWithText();
    expect(alert).toHaveTextContent('Enter a username and password.');
    expect(username()).toHaveAttribute('aria-invalid', 'true');
    expect(password()).toHaveAttribute('aria-invalid', 'true');
    expect(username()).toHaveFocus();
    expect(calls.login).toBe(0);
  });

  it('sends the untrimmed username (trim is for emptiness only)', async () => {
    let body = null;
    server.use(http.post('/api/auth/login/', async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ detail: 'Invalid username or password.' }, { status: 400 });
    }));
    await loginForm();
    const u = user();
    await u.type(username(), ' al ');
    await u.type(password(), 'x{Enter}');
    await alertWithText();
    expect(body.username).toBe(' al ');
  });

  it('resubmit replaces the panel; identical repeated error is re-announced', async () => {
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'wrong{Enter}');
    const first = (await alertWithText()).querySelector('[data-msg]');
    await u.type(password(), 'wrong{Enter}');
    await waitFor(() => expect(screen.getByRole('alert').querySelector('[data-msg]')).not.toBe(first));
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password.');
    // aria wiring cleared after non-field error
    expect(username()).not.toHaveAttribute('aria-invalid');
  });

  it('field error panel is cleared on a later successful attempt', async () => {
    await loginForm();
    const u = user();
    await u.click(submitBtn());
    await alertWithText();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await screen.findByText('You are logged in');
  });

  it('5xx -> unreachable message, button re-enabled', async () => {
    server.use(http.post('/api/auth/login/', () => new HttpResponse(null, { status: 503 })));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(UNREACH));
    expect(submitBtn()).toBeEnabled();
  });

  it('network failure -> unreachable message', async () => {
    server.use(http.post('/api/auth/login/', () => HttpResponse.error()));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(UNREACH));
  });

  it('403 CSRF failure -> generic unreachable message, no redirect (addendum 1)', async () => {
    server.use(http.post('/api/auth/login/', () => HttpResponse.json({ detail: 'CSRF Failed: Origin checking failed' }, { status: 403 })));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    const alert = await alertWithText();
    expect(alert).toHaveTextContent(UNREACH);
    expect(alert).not.toHaveTextContent('CSRF');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('csrf fetch failure -> unreachable message, no login request', async () => {
    server.use(http.get('/api/auth/csrf/', () => HttpResponse.error()));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(UNREACH));
    expect(calls.login).toBe(0);
  });

  it('400 with unexpected detail shape -> invalid credentials string', async () => {
    server.use(http.post('/api/auth/login/', () => HttpResponse.json({ detail: { a: 1 } }, { status: 400 })));
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password.'));
  });

  it('password is never stored in web storage', async () => {
    await loginForm();
    const u = user();
    await u.type(username(), 'alice');
    await u.type(password(), 'secret{Enter}');
    await screen.findByText('You are logged in');
    expect(JSON.stringify({ ...localStorage })).not.toContain('secret');
    expect(JSON.stringify({ ...sessionStorage })).not.toContain('secret');
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });
});

describe('LoginPage: bfcache re-check keeps the form mounted', () => {
  it('persisted pageshow does not unmount the form: typed username survives', async () => {
    await loginForm('/');
    await user().type(username(), 'alice');
    const before = calls.me;
    server.use(http.get('/api/auth/me/', async () => {
      calls.me++;
      await delay(80);
      return HttpResponse.json({ detail: 'Authentication credentials were not provided.' }, { status: 403 });
    }));
    const e = new Event('pageshow');
    e.persisted = true;
    window.dispatchEvent(e);
    await waitFor(() => expect(calls.me).toBe(before + 1));
    expect(screen.getByLabelText('Username')).toHaveValue('alice');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    await delay(150);
    expect(screen.getByLabelText('Username')).toHaveValue('alice');
  });
});

describe('AuthProvider: stale bfcache /me re-check must not overwrite newer state', () => {
  it('a /me 403 resolving after a successful login does not bounce the user back to login', async () => {
    await loginForm('/');
    // bfcache restore starts a re-check whose response is slow
    server.use(http.get('/api/auth/me/', async () => {
      calls.me++;
      await delay(150);
      return HttpResponse.json({ detail: 'Authentication credentials were not provided.' }, { status: 403 });
    }));
    const e = new Event('pageshow');
    e.persisted = true;
    window.dispatchEvent(e);
    await waitFor(() => expect(calls.me).toBe(2));
    // user signs in while the stale check is in flight
    await user().type(username(), 'alice');
    await user().type(password(), 'secret{Enter}');
    await screen.findByText('You are logged in');
    // stale 403 now resolves
    await delay(300);
    expect(screen.getByText('You are logged in')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeNull();
  });
});

describe('LoginPage: busy guard', () => {
  it('two synchronous submits in one tick send exactly one login request', async () => {
    server.use(http.post('/api/auth/login/', async () => {
      calls.login++;
      await delay(60);
      return HttpResponse.json({ id: 1, username: 'alice', email: 'a@x.io' });
    }));
    await loginForm('/');
    await user().type(username(), 'alice');
    await user().type(password(), 'secret');
    const form = username().closest('form');
    fireEvent.submit(form);
    fireEvent.submit(form);
    await screen.findByText('You are logged in');
    expect(calls.login).toBe(1);
  });
});

describe('LoginPage: unreachable /me message is announced', () => {
  it('the role=alert region is mounted empty, then receives the message', async () => {
    server.use(http.get('/api/auth/me/', () => HttpResponse.error()));
    /** @type {MutationRecord[]} */
    const records = [];
    const obs = new MutationObserver((r) => records.push(...r));
    obs.observe(document.body, { childList: true, subtree: true });
    renderApp({ route: '/login' });
    await screen.findByText(UNREACH);
    await new Promise((r) => setTimeout(r, 0));
    obs.disconnect();
    const alert = screen.getByRole('alert');
    const isAlertTree = (n) => n.nodeType === 1 && (n === alert || n.contains(alert));
    const insertedAt = records.findIndex((r) => [...r.addedNodes].some(isAlertTree));
    const filledAt = records.findIndex((r) => r.target === alert && r.addedNodes.length > 0);
    expect(insertedAt).toBeGreaterThanOrEqual(0);
    expect(filledAt).toBeGreaterThan(insertedAt);
  });
});
