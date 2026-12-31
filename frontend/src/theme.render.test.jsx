import { screen } from '@testing-library/react';
import { applyTheme } from './theme';
import { renderApp } from './test/renderApp';

const mm = (matches) => (q) => ({ matches, media: q, addEventListener() {}, removeEventListener() {} });

describe('S1: login renders under both themes', () => {
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  it('light: data-theme=light applied and the login page renders', async () => {
    applyTheme({ matchMedia: mm(true), document });
    renderApp({ route: '/login' });
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('dark (canonical): no data-theme attribute and the login page renders', async () => {
    document.documentElement.dataset.theme = 'light';
    applyTheme({ matchMedia: mm(false), document });
    renderApp({ route: '/login' });
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });
});
