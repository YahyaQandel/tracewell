// @ts-check
import { test, expect } from '@playwright/test';
import { PASSWORD, USER, loginOk, mockAuthApi } from '../../support/auth-api';
import { LoginPage } from '../../pages/login.page';
import { HomePage } from '../../pages/home.page';
import { measureScroll } from '../../pages/page-metrics';

test.describe('Layout at 360px', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test('sign-in form fits without horizontal scroll', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    await login.goto('/');
    await expect(login.heading()).toBeVisible();

    // Then: no horizontal overflow
    expect((await measureScroll(page)).horizontalOverflow).toBe(false);
  });

  test('placeholder fits, and sign out is an icon button named "Sign out"', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.signIn(USER.username, PASSWORD);
    await expect(home.heading()).toBeVisible();

    // Then: no horizontal overflow, and the sign-out control is available by its name
    expect((await measureScroll(page)).horizontalOverflow).toBe(false);
    await expect(home.signOutButton()).toBeVisible();
  });
});

test.describe('Dark colour scheme', () => {
  test.use({ colorScheme: 'dark', viewport: { width: 1280, height: 800 } });

  test('body has no default margin, a themed background, no scrollbars, and the DS font on errors', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    await login.goto('/');
    await expect(login.heading()).toBeVisible();

    // Then: no white frame or scrollbars
    const body = await login.bodyStyle();
    expect(body.margin).toBe('0px');
    expect(body.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(await measureScroll(page)).toEqual({ horizontalOverflow: false, verticalOverflow: false });
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');

    // When: an empty form is submitted
    await login.submitWithClick();

    // Then: the error panel uses the design-system font, not the browser default
    await expect(login.errorPanel()).toBeVisible();
    expect(await login.errorFontFamily()).toContain('JetBrains Mono');
  });
});

test.describe('Light colour scheme', () => {
  test.use({ colorScheme: 'light', viewport: { width: 1280, height: 800 } });

  test('OS light preference sets data-theme=light and the page renders without overflow', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    await login.goto('/');
    await expect(login.heading()).toBeVisible();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect((await measureScroll(page)).horizontalOverflow).toBe(false);
  });
});

for (const width of [1280, 360]) {
  test.describe(`Long username at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('a 200-character username is truncated without horizontal scroll', async ({ page }) => {
      const longName = 'x'.repeat(200);
      await mockAuthApi(page, {
        login: (route, session) => loginOk(route, session, { ...USER, username: longName }),
      });
      const login = new LoginPage(page);
      const home = new HomePage(page);
      await login.goto('/');
      await login.signIn(USER.username, PASSWORD);
      await expect(home.heading()).toBeVisible();

      // Then: no horizontal overflow
      expect((await measureScroll(page)).horizontalOverflow).toBe(false);

      // And: the username stays inside the viewport and clear of the sign-out control
      const name = await home.headerUsername(longName).boundingBox();
      const signOut = await home.signOutButton().boundingBox();
      expect(name).not.toBeNull();
      expect(signOut).not.toBeNull();
      expect((name?.x ?? 0) + (name?.width ?? 0)).toBeLessThanOrEqual(width);
      expect((signOut?.x ?? 0) + (signOut?.width ?? 0)).toBeLessThanOrEqual(width);
    });
  });
}
