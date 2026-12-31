import config from '../vite.config.js';

describe('vite config (AC5a same-origin proxy)', () => {
  it('proxies /api to the Django dev server without changeOrigin', () => {
    const proxy = config.server.proxy['/api'];
    expect(proxy.target).toBe('http://localhost:8000');
    expect(proxy.changeOrigin).not.toBe(true);
  });
});

describe('package.json', () => {
  it('keeps build tooling (vite, @vitejs/plugin-react) in devDependencies, not dependencies', async () => {
    const { readFileSync } = await import('node:fs');
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.devDependencies).toHaveProperty('vite');
    expect(pkg.devDependencies).toHaveProperty('@vitejs/plugin-react');
    expect(pkg.dependencies).not.toHaveProperty('vite');
    expect(pkg.dependencies).not.toHaveProperty('@vitejs/plugin-react');
  });
});
