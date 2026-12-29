import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { calls, backend } from '../test/handlers';
import { request, readCookie, ApiNetworkError } from './client';

describe('api client (AC5a)', () => {
  it('GET uses a relative URL and same-origin credentials, no CSRF header', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    await request('GET', '/api/auth/me/');
    const [url, init] = spy.mock.calls[0];
    expect(url).toBe('/api/auth/me/');
    expect(init.credentials).toBe('same-origin');
    expect(init.headers['X-CSRFToken']).toBeUndefined();
    expect(calls.csrf).toBe(0);
  });

  it('fetches /api/auth/csrf/ first when no csrftoken cookie, then sends X-CSRFToken', async () => {
    let header = null;
    server.use(
      http.post('/api/auth/login/', ({ request: r }) => {
        header = r.headers.get('x-csrftoken');
        calls.log.push('login');
        return HttpResponse.json({ id: 1 });
      }),
    );
    await request('POST', '/api/auth/login/', { username: 'a', password: 'b' });
    expect(calls.log).toEqual(['csrf', 'login']);
    expect(header).toBe('tok1');
  });

  it('does not fetch csrf when the cookie is present', async () => {
    document.cookie = 'csrftoken=existing; path=/';
    let header = null;
    server.use(
      http.post('/api/auth/logout/', ({ request: r }) => {
        header = r.headers.get('x-csrftoken');
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await request('POST', '/api/auth/logout/');
    expect(calls.csrf).toBe(0);
    expect(header).toBe('existing');
  });

  it('sends JSON body with credentials same-origin on unsafe requests', async () => {
    document.cookie = 'csrftoken=x; path=/';
    const spy = vi.spyOn(globalThis, 'fetch');
    await request('POST', '/api/auth/login/', { username: 'alice', password: 'secret' });
    const [, init] = spy.mock.calls[0];
    expect(init.credentials).toBe('same-origin');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ username: 'alice', password: 'secret' });
  });

  it('re-reads the cookie on every call (rotation)', async () => {
    document.cookie = 'csrftoken=one; path=/';
    const seen = [];
    server.use(
      http.post('/api/auth/logout/', ({ request: r }) => {
        seen.push(r.headers.get('x-csrftoken'));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await request('POST', '/api/auth/logout/');
    document.cookie = 'csrftoken=two; path=/';
    await request('POST', '/api/auth/logout/');
    expect(seen).toEqual(['one', 'two']);
  });

  it('csrf fetch failure throws ApiNetworkError and sends no unsafe request', async () => {
    server.use(http.get('/api/auth/csrf/', () => HttpResponse.error()));
    await expect(request('POST', '/api/auth/login/', {})).rejects.toBeInstanceOf(ApiNetworkError);
    expect(calls.login).toBe(0);
  });

  it('csrf endpoint that sets no cookie throws ApiNetworkError', async () => {
    server.use(http.get('/api/auth/csrf/', () => HttpResponse.json({})));
    await expect(request('POST', '/api/auth/login/', {})).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it('returns {status,data} for HTTP errors; data null for empty or non-JSON body', async () => {
    server.use(
      http.get('/api/auth/me/', () => HttpResponse.json({ detail: 'x' }, { status: 403 })),
    );
    expect(await request('GET', '/api/auth/me/')).toEqual({ status: 403, data: { detail: 'x' } });
    server.use(http.get('/api/auth/me/', () => new HttpResponse('<html>', { status: 502 })));
    expect(await request('GET', '/api/auth/me/')).toEqual({ status: 502, data: null });
    server.use(http.get('/api/auth/me/', () => new HttpResponse(null, { status: 204 })));
    expect(await request('GET', '/api/auth/me/')).toEqual({ status: 204, data: null });
  });

  it('transport failure throws ApiNetworkError', async () => {
    server.use(http.get('/api/auth/me/', () => HttpResponse.error()));
    await expect(request('GET', '/api/auth/me/')).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it('readCookie returns null when absent', () => {
    expect(readCookie('csrftoken')).toBeNull();
    document.cookie = 'csrftoken=abc; path=/';
    expect(readCookie('csrftoken')).toBe('abc');
  });
});
