// @ts-check
import { test, expect } from '@playwright/test';

const USER = { id: 1, username: 'alice', email: 'alice@example.com' };

/** Mock the 4 documented auth endpoints; state lives per test. */
async function mockApi(page, user = USER) {
  const state = { signedIn: false };
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.route('**/api/auth/**', async (route) => {
    const url = new URL(route.request().url());
    const method = route.request().method();
    const json = (status, body, headers = {}) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body), headers });
    if (url.pathname === '/api/auth/csrf/') {
      return json(200, {}, { 'set-cookie': 'csrftoken=tok1; Path=/' });
    }
    if (url.pathname === '/api/auth/me/') {
      return state.signedIn
        ? json(200, user)
        : json(403, { detail: 'Authentication credentials were not provided.' });
    }
    if (url.pathname === '/api/auth/login/' && method === 'POST') {
      const body = route.request().postDataJSON();
      if (body.username === 'alice' && body.password === 'secret') {
        state.signedIn = true;
        return json(200, user);
      }
      return json(400, { detail: 'Invalid username or password.' });
    }
    if (url.pathname === '/api/auth/logout/' && method === 'POST') {
      state.signedIn = false;
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ status: 404 });
  });
}

test.beforeEach(async ({ page }) => mockApi(page));

test('signed out / shows login with username focused', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByLabel('Username')).toBeFocused();
});

test('bad credentials show an alert', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill('alice');
  await page.getByLabel('Password').fill('wrong');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Invalid username or password.');
});

test('good credentials reach the placeholder, sign out returns to login', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill('alice');
  await page.getByLabel('Password').fill('secret');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('You are logged in')).toBeVisible();
  await expect(page.getByText('Signed in as alice')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('360px viewport has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test('light OS preference sets data-theme=light', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const page = await ctx.newPage();
  await mockApi(page);
  await page.goto('http://localhost:5173/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await ctx.close();
});

const noScroll = (page) =>
  page.evaluate(() => {
    const d = document.documentElement;
    return { h: d.scrollWidth > d.clientWidth, v: d.scrollHeight > d.clientHeight };
  });

for (const scheme of ['dark', 'light']) {
  test(`${scheme}: body margin 0, themed background, no scroll, DS font on alert (BUG-1/2)`, async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await mockApi(page);
    await page.goto('http://localhost:5173/');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.body).margin)).toBe('0px');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(await noScroll(page)).toEqual({ h: false, v: false });
    await page.getByRole('button', { name: 'Sign in' }).click();
    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    const font = await alert.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font).toContain('JetBrains Mono');
    await ctx.close();
  });
}

for (const width of [1280, 360]) {
  test(`long username does not overflow at ${width}px (BUG-3)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await mockApi(page, { ...USER, username: 'x'.repeat(200) });
    await page.goto('/');
    await page.getByLabel('Username').fill('alice');
    await page.getByLabel('Password').fill('secret');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('You are logged in')).toBeVisible();
    expect((await noScroll(page)).h).toBe(false);
    const box = await page.locator('.tw-header__actions').boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}
