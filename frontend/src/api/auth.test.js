import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { backend, USER } from '../test/handlers';
import { login, logout, getMe, fetchCsrf } from './auth';

describe('auth api', () => {
  it('login posts credentials and returns status/data', async () => {
    const r = await login('alice', 'secret');
    expect(r).toEqual({ status: 200, data: USER });
  });
  it('logout returns 204', async () => {
    expect((await logout()).status).toBe(204);
  });
  it('getMe returns 403 when signed out', async () => {
    expect((await getMe()).status).toBe(403);
  });
  it('fetchCsrf returns 200', async () => {
    expect((await fetchCsrf()).status).toBe(200);
  });
});
