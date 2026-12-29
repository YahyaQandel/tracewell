// @ts-check
// Dark is canonical; light only when the OS asks for it. Applied once at startup.

/** @param {{matchMedia: (q: string) => {matches: boolean}, document: Document}} win */
export function applyTheme(win) {
  const root = win.document.documentElement;
  if (win.matchMedia('(prefers-color-scheme: light)').matches) {
    root.dataset.theme = 'light';
  } else {
    root.removeAttribute('data-theme');
  }
}
