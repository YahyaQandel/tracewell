import { applyTheme } from './theme';

const mm = (matches) => (q) => ({ matches, media: q });

describe('theme', () => {
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  it('sets data-theme=light when OS prefers light', () => {
    applyTheme({ matchMedia: mm(true), document });
    expect(document.documentElement.dataset.theme).toBe('light');
  });
  it('leaves dark canonical (no attribute) otherwise', () => {
    document.documentElement.dataset.theme = 'light';
    applyTheme({ matchMedia: mm(false), document });
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
  it('queries prefers-color-scheme: light', () => {
    const spy = vi.fn(mm(false));
    applyTheme({ matchMedia: spy, document });
    expect(spy).toHaveBeenCalledWith('(prefers-color-scheme: light)');
  });
});
