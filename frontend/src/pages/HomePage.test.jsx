import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import { calls, backend } from '../test/handlers';
import { renderApp } from '../test/renderApp';

const signOutBtn = () => screen.getByRole('button', { name: 'Sign out' });
const home = async () => {
  backend.sessionActive = true;
  renderApp({ route: '/' });
  await screen.findByText('You are logged in');
};

describe('HomePage placeholder + sign out (S4)', () => {
  it('shows the verbatim placeholder copy and username', async () => {
    await home();
    expect(screen.getByText('Signed in as alice')).toBeInTheDocument();
    expect(screen.getByText('Runs, projects and organisations will appear here.')).toBeInTheDocument();
    expect(screen.getByText('alice', { selector: '.tw-meta' })).toBeInTheDocument();
  });

  it('sign out POSTs with X-CSRFToken, goes to login, focuses username, no confirm', async () => {
    let header = null;
    server.use(http.post('/api/auth/logout/', ({ request }) => {
      header = request.headers.get('x-csrftoken');
      backend.sessionActive = false;
      return new HttpResponse(null, { status: 204 });
    }));
    await home();
    await userEvent.setup().click(signOutBtn());
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(header).toBe('tok1');
    expect(screen.getByLabelText('Username')).toHaveFocus();
    expect(screen.queryByText('You are logged in')).toBeNull();
  });

  it('logout 403 (expired session) still lands on login', async () => {
    server.use(http.post('/api/auth/logout/', () => HttpResponse.json({}, { status: 403 })));
    await home();
    await userEvent.setup().click(signOutBtn());
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('logout 403 CSRF Failed keeps the session: stays on placeholder with sign-out error', async () => {
    server.use(http.post('/api/auth/logout/', () => HttpResponse.json({ detail: 'CSRF Failed: CSRF token missing.' }, { status: 403 })));
    await home();
    await userEvent.setup().click(signOutBtn());
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot sign out. Try again.');
    expect(screen.getByText('You are logged in')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeNull();
  });

  it('logout failure stays put with role=alert message', async () => {
    server.use(http.post('/api/auth/logout/', () => new HttpResponse(null, { status: 500 })));
    await home();
    await userEvent.setup().click(signOutBtn());
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot sign out. Try again.');
    expect(screen.getByText('You are logged in')).toBeInTheDocument();
    server.use(http.post('/api/auth/logout/', () => HttpResponse.error()));
    await userEvent.setup().click(signOutBtn());
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Cannot sign out. Try again.'));
  });

  it('double click sends exactly one logout request', async () => {
    server.use(http.post('/api/auth/logout/', async () => {
      calls.logout++;
      await delay(60);
      backend.sessionActive = false;
      return new HttpResponse(null, { status: 204 });
    }));
    await home();
    await userEvent.setup().dblClick(signOutBtn());
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(calls.logout).toBe(1);
  });

  it('Back after sign-out (bfcache restore) does not show the placeholder', async () => {
    await home();
    await userEvent.setup().click(signOutBtn());
    await screen.findByRole('heading', { name: 'Sign in' });
    const meBefore = calls.me;
    const e = new Event('pageshow');
    e.persisted = true;
    act(() => { window.dispatchEvent(e); });
    await waitFor(() => expect(calls.me).toBe(meBefore + 1));
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(screen.queryByText('You are logged in')).toBeNull();
  });

  it('bfcache restore of a stale placeholder with a dead session re-checks /me and lands on login', async () => {
    await home();
    // session dies server-side while the page sits frozen in bfcache
    backend.sessionActive = false;
    const meBefore = calls.me;
    const e = new Event('pageshow');
    e.persisted = true;
    act(() => { window.dispatchEvent(e); });
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(calls.me).toBe(meBefore + 1);
    expect(screen.queryByText('You are logged in')).toBeNull();
  });

  it('history Back after sign-out does not show the placeholder', async () => {
    backend.sessionActive = true;
    const r = renderApp({ route: '/', initialEntries: ['/login', '/'] });
    await screen.findByText('You are logged in');
    await userEvent.setup().click(signOutBtn());
    await screen.findByRole('heading', { name: 'Sign in' });
    act(() => { r.back(); });
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(screen.queryByText('You are logged in')).toBeNull();
  });
});

describe('AppTopBar responsive Sign out', () => {
  const setNarrow = (narrow) => {
    window.matchMedia = (q) => ({
      matches: narrow && q === '(max-width: 480px)', media: q,
      addEventListener() {}, removeEventListener() {},
    });
  };
  it('wide: text button only', async () => {
    setNarrow(false);
    await home();
    expect(screen.getAllByRole('button', { name: 'Sign out' })).toHaveLength(1);
    expect(signOutBtn()).toHaveTextContent('Sign out');
  });
  it('narrow: IconButton labelled Sign out with an icon, no visible text, still one control', async () => {
    setNarrow(true);
    await home();
    expect(screen.getAllByRole('button', { name: 'Sign out' })).toHaveLength(1);
    expect(signOutBtn()).toHaveClass('tw-iconbtn');
    expect(signOutBtn().querySelector('svg').childElementCount).toBeGreaterThan(0);
    await userEvent.setup().click(signOutBtn());
    await screen.findByRole('heading', { name: 'Sign in' });
  });
});
