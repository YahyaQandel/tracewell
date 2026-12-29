// @ts-check
import '@testing-library/jest-dom/vitest';
import '../lucide-global';
import { cleanup } from '@testing-library/react';
import { server } from './server';
import { resetCalls, resetBackend } from './handlers';

// jsdom has no matchMedia; default to "no match" (tests override).
window.matchMedia = /** @type {any} */ (
  (/** @type {string} */ query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })
);

// jsdom fetch rejects relative URLs; resolve them against the page origin.
// Sits below vi.spyOn so client unit tests still see the relative string.
const realFetch = globalThis.fetch;
globalThis.fetch = /** @type {any} */ (
  (/** @type {any} */ input, /** @type {any} */ init) =>
    realFetch(typeof input === 'string' && input.startsWith('/') ? new URL(input, location.origin).href : input, init)
);

function clearCookies() {
  document.cookie = 'csrftoken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  clearCookies();
  resetCalls();
  resetBackend();
});
afterAll(() => server.close());
