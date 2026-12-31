import { StrictMode } from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { calls, backend, USER } from '../test/handlers';
import { AuthProvider, useAuth } from './AuthContext';

let api;
function Probe() {
  api = useAuth();
  return <div data-testid="s">{api.status}|{api.user ? api.user.username : '-'}|{String(api.meUnreachable)}</div>;
}
const mount = (strict = false) => {
  const tree = <AuthProvider><Probe /></AuthProvider>;
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree);
};
const state = () => screen.getByTestId('s').textContent;

describe('AuthProvider /me bootstrap', () => {
  it('starts checking, then authenticated on 200', async () => {
    backend.sessionActive = true;
    mount();
    expect(state()).toMatch(/^checking/);
    await waitFor(() => expect(state()).toBe('authenticated|alice|false'));
  });
  it('403 -> anonymous silently', async () => {
    mount();
    await waitFor(() => expect(state()).toBe('anonymous|-|false'));
  });
  it('401 -> anonymous silently', async () => {
    server.use(http.get('/api/auth/me/', () => HttpResponse.json({}, { status: 401 })));
    mount();
    await waitFor(() => expect(state()).toBe('anonymous|-|false'));
  });
  it('network error -> anonymous + meUnreachable', async () => {
    server.use(http.get('/api/auth/me/', () => HttpResponse.error()));
    mount();
    await waitFor(() => expect(state()).toBe('anonymous|-|true'));
  });
  it('5xx -> anonymous + meUnreachable', async () => {
    server.use(http.get('/api/auth/me/', () => new HttpResponse(null, { status: 500 })));
    mount();
    await waitFor(() => expect(state()).toBe('anonymous|-|true'));
  });
  it('StrictMode issues exactly one /me', async () => {
    mount(true);
    await waitFor(() => expect(state()).toMatch(/^anonymous/));
    expect(calls.me).toBe(1);
  });
  it('pageshow persisted re-checks /me', async () => {
    mount();
    await waitFor(() => expect(state()).toMatch(/^anonymous/));
    backend.sessionActive = true;
    act(() => {
      const e = new Event('pageshow');
      e.persisted = true;
      window.dispatchEvent(e);
    });
    expect(state()).toMatch(/^checking/);
    await waitFor(() => expect(state()).toBe('authenticated|alice|false'));
    expect(calls.me).toBe(2);
  });
  it('pageshow not persisted does nothing', async () => {
    mount();
    await waitFor(() => expect(state()).toMatch(/^anonymous/));
    act(() => { window.dispatchEvent(new Event('pageshow')); });
    expect(calls.me).toBe(1);
  });
});

describe('AuthProvider login', () => {
  const ready = async () => { mount(); await waitFor(() => expect(state()).toMatch(/^anonymous/)); };
  it('200 -> ok and authenticated', async () => {
    await ready();
    let r;
    await act(async () => { r = await api.login('alice', 'secret'); });
    expect(r).toEqual({ ok: true });
    expect(state()).toBe('authenticated|alice|false');
  });
  it('400 -> invalid with server detail', async () => {
    await ready();
    let r;
    await act(async () => { r = await api.login('alice', 'bad'); });
    expect(r).toEqual({ ok: false, kind: 'invalid', message: 'Invalid username or password.' });
    expect(state()).toMatch(/^anonymous/);
  });
  it('400 with odd detail shape -> fallback message', async () => {
    server.use(http.post('/api/auth/login/', () => HttpResponse.json({ detail: ['x'] }, { status: 400 })));
    await ready();
    let r;
    await act(async () => { r = await api.login('a', 'b'); });
    expect(r.message).toBe('Invalid username or password.');
  });
  it('400 with non-JSON body -> fallback message', async () => {
    server.use(http.post('/api/auth/login/', () => new HttpResponse('nope', { status: 400 })));
    await ready();
    let r;
    await act(async () => { r = await api.login('a', 'b'); });
    expect(r).toMatchObject({ kind: 'invalid', message: 'Invalid username or password.' });
  });
  it('403 CSRF failure -> unreachable, stays anonymous (addendum 1)', async () => {
    server.use(http.post('/api/auth/login/', () => HttpResponse.json({ detail: 'CSRF Failed: token missing' }, { status: 403 })));
    await ready();
    let r;
    await act(async () => { r = await api.login('alice', 'secret'); });
    expect(r).toEqual({ ok: false, kind: 'unreachable', message: 'Cannot reach Tracewell. Check your connection and try again.' });
    expect(state()).toMatch(/^anonymous/);
  });
  it('500 and network error -> unreachable', async () => {
    await ready();
    server.use(http.post('/api/auth/login/', () => new HttpResponse(null, { status: 500 })));
    let r;
    await act(async () => { r = await api.login('alice', 'secret'); });
    expect(r.kind).toBe('unreachable');
    server.use(http.post('/api/auth/login/', () => HttpResponse.error()));
    await act(async () => { r = await api.login('alice', 'secret'); });
    expect(r.kind).toBe('unreachable');
  });
  it('csrf fetch failure -> unreachable, no login request', async () => {
    server.use(http.get('/api/auth/csrf/', () => HttpResponse.error()));
    await ready();
    let r;
    await act(async () => { r = await api.login('alice', 'secret'); });
    expect(r.kind).toBe('unreachable');
    expect(calls.login).toBe(0);
  });
});

describe('AuthProvider logout', () => {
  const signedIn = async () => {
    backend.sessionActive = true;
    mount();
    await waitFor(() => expect(state()).toMatch(/^authenticated/));
  };
  it('204 -> anonymous, user null', async () => {
    await signedIn();
    let r;
    await act(async () => { r = await api.logout(); });
    expect(r).toEqual({ ok: true });
    expect(state()).toBe('anonymous|-|false');
  });
  it('403 (expired) -> still anonymous (addendum 3)', async () => {
    server.use(http.post('/api/auth/logout/', () => HttpResponse.json({}, { status: 403 })));
    await signedIn();
    let r;
    await act(async () => { r = await api.logout(); });
    expect(r).toEqual({ ok: true });
    expect(state()).toMatch(/^anonymous/);
  });
  it('403 CSRF Failed -> session still alive: ok false, stays authenticated', async () => {
    server.use(http.post('/api/auth/logout/', () => HttpResponse.json({ detail: 'CSRF Failed: CSRF token missing.' }, { status: 403 })));
    await signedIn();
    let r;
    await act(async () => { r = await api.logout(); });
    expect(r).toEqual({ ok: false });
    expect(state()).toMatch(/^authenticated/);
  });
  it('500 / network -> ok false, state unchanged', async () => {
    await signedIn();
    server.use(http.post('/api/auth/logout/', () => new HttpResponse(null, { status: 500 })));
    let r;
    await act(async () => { r = await api.logout(); });
    expect(r).toEqual({ ok: false });
    expect(state()).toMatch(/^authenticated/);
    server.use(http.post('/api/auth/logout/', () => HttpResponse.error()));
    await act(async () => { r = await api.logout(); });
    expect(r).toEqual({ ok: false });
  });
  it('post-login logout uses the rotated csrf cookie (addendum 2)', async () => {
    backend.rotateOnLogin = true;
    let header = null;
    server.use(http.post('/api/auth/logout/', ({ request }) => {
      header = request.headers.get('x-csrftoken');
      return new HttpResponse(null, { status: 204 });
    }));
    mount();
    await waitFor(() => expect(state()).toMatch(/^anonymous/));
    await act(async () => { await api.login('alice', 'secret'); });
    expect(document.cookie).toContain('csrftoken=tok2');
    await act(async () => { await api.logout(); });
    expect(header).toBe('tok2');
  });
});
