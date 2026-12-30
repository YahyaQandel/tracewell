// @ts-check
import { test, expect } from '@playwright/test';
import { PASSWORD, USER, createGate, defaultHandlers, json, mockAuthApi } from '../../support/auth-api';
import { LoginPage } from '../../pages/login.page';
import { HomePage } from '../../pages/home.page';

test.describe('Session checks and edge cases', () => {
  test('submitting three times while sign-in is in flight sends exactly one request', async ({ page }) => {
    const gate = createGate();
    const api = await mockAuthApi(page, {
      login: async (route, session) => {
        await gate.ready;
        return defaultHandlers.login(route, session);
      },
    });
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.fillCredentials(USER.username, PASSWORD);

    // When: Enter is pressed three times while the first request is still pending
    await login.submitWithEnter();
    await login.submitWithEnter();
    await login.submitWithEnter();

    // Then: one request is in flight and the button shows busy
    await expect.poll(() => api.count('login')).toBe(1);
    await expect(login.signInButton()).toBeDisabled();

    // When: the request completes
    gate.release();

    // Then: the placeholder is shown and still only one login request was sent
    await expect(home.heading()).toBeVisible();
    expect(api.count('login')).toBe(1);
  });

  test('expired session on the app root redirects to sign-in silently', async ({ page }) => {
    const api = await mockAuthApi(page);
    const login = new LoginPage(page);

    // Given: no session (session check returns 403)
    // When: opening the app root
    await login.goto('/');

    // Then: sign-in is shown with no error message
    await expect(login.heading()).toBeVisible();
    await expect(login.errorPanel()).toHaveCount(0);
    expect(api.count('me')).toBeGreaterThanOrEqual(1);
  });

  test('unknown path while signed out redirects to sign-in and shows no protected content', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);

    // When: opening a path that does not exist
    await login.goto('/runs/12/does-not-exist');

    // Then: sign-in is shown, and the placeholder text is never shown
    await expect(login.heading()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await expect(home.heading()).toHaveCount(0);
  });

  test('while the session check is pending, no form or protected content is shown', async ({ page }) => {
    const gate = createGate();
    await mockAuthApi(page, {
      me: async (route, session) => {
        await gate.ready;
        return defaultHandlers.me(route, session);
      },
    });
    const login = new LoginPage(page);
    const home = new HomePage(page);

    // When: the app root is opened and the session check has not answered yet
    await login.goto('/');

    // Then: neither the form nor the placeholder is rendered
    await expect(login.usernameField()).toHaveCount(0);
    await expect(home.heading()).toHaveCount(0);

    // When: the session check answers (signed out)
    gate.release();

    // Then: the sign-in form is shown
    await expect(login.heading()).toBeVisible();
  });

  test('sign out with 403 (session already expired) still returns to sign-in', async ({ page }) => {
    await mockAuthApi(page, {
      logout: (route) => json(route, 403, { detail: 'Authentication credentials were not provided.' }),
    });
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.signIn(USER.username, PASSWORD);
    await expect(home.heading()).toBeVisible();

    // When: signing out
    await home.signOut();

    // Then: sign-in is shown with no sign-out error
    await expect(login.heading()).toBeVisible();
    await expect(home.alert()).toHaveCount(0);
  });
});
