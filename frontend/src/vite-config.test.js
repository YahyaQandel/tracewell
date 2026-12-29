import config from '../vite.config.js';

describe('vite config (AC5a same-origin proxy)', () => {
  it('proxies /api to the Django dev server without changeOrigin', () => {
    const proxy = config.server.proxy['/api'];
    expect(proxy.target).toBe('http://localhost:8000');
    expect(proxy.changeOrigin).not.toBe(true);
  });
});
