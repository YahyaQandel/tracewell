import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from './test/server';
import { calls, backend } from './test/handlers';
import { renderApp } from './test/renderApp';

describe('route guard (S3, AC4)', () => {
  it.each(['/', '/nope', '/runs/12/deep'])('signed out at %s -> login, no alert', async (route) => {
    renderApp({ route });
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    expect(screen.queryByText('You are logged in')).toBeNull();
  });

  it('never renders protected content while /me is pending; mark-only blank surface', async () => {
    backend.sessionActive = true;
    server.use(http.get('/api/auth/me/', async () => {
      await delay(100);
      return HttpResponse.json({ id: 1, username: 'alice', email: 'a@x.io' });
    }));
    renderApp({ route: '/' });
    expect(screen.queryByText('You are logged in')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeNull();
    expect(screen.queryByLabelText('Username')).toBeNull();
    expect(screen.getByRole('img', { name: 'Tracewell' })).toBeInTheDocument();
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
  });

  it('signed-out + pending /me also shows no login form flash', async () => {
    server.use(http.get('/api/auth/me/', async () => {
      await delay(60);
      return HttpResponse.json({}, { status: 403 });
    }));
    renderApp({ route: '/login' });
    expect(screen.queryByLabelText('Username')).toBeNull();
    expect(await screen.findByLabelText('Username')).toBeInTheDocument();
  });

  it('/me 403 -> silent redirect (no error panel)', async () => {
    renderApp({ route: '/' });
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('/me network error -> login with the unreachable message (set right after mount)', async () => {
    server.use(http.get('/api/auth/me/', () => HttpResponse.error()));
    renderApp({ route: '/' });
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach Tracewell. Check your connection and try again.'));
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('/me 500 -> login with unreachable message', async () => {
    server.use(http.get('/api/auth/me/', () => new HttpResponse(null, { status: 500 })));
    renderApp({ route: '/anything' });
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach Tracewell'));
  });

  it('signed in: unknown path redirects to placeholder; reload keeps session via /me', async () => {
    backend.sessionActive = true;
    renderApp({ route: '/does/not/exist' });
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
    expect(calls.me).toBe(1);
  });

  it('after redirect + sign in lands on placeholder (no return-to-page)', async () => {
    const app = renderApp({ route: '/some/deep/page' });
    const { default: userEvent } = await import('@testing-library/user-event');
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText('Username'), 'alice');
    expect(app.pathname()).toBe('/login');
    await u.type(screen.getByLabelText('Password'), 'secret{Enter}');
    expect(await screen.findByText('You are logged in')).toBeInTheDocument();
    expect(app.pathname()).toBe('/');
  });
});


describe('app root (BUG-1)', () => {
  it('applies the design-system tw-app class to the app root', async () => {
    const { container } = renderApp({ route: '/' });
    await screen.findByRole('heading', { name: 'Sign in' });
    expect(container.firstElementChild).toHaveClass('tw-app');
  });
});
