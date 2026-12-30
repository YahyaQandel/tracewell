// @ts-check
import { test, expect } from '@playwright/test';
import { CSRF_FIRST, CSRF_ROTATED, PASSWORD, USER, json, mockAuthApi } from '../../support/auth-api';
import { LoginPage } from '../../pages/login.page';
import { HomePage } from '../../pages/home.page';

test.describe('Sign in and sign out', () => {
  test('signed-out visitor sees the sign-in form with Username focused', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);

    // Given: signed out
    // When: opening the app root
    await login.goto('/');

    // Then: sign-in form with Username focused
    await expect(login.heading()).toBeVisible();
    await expect(login.usernameField()).toBeFocused();
  });

  test('valid credentials submitted with Enter reach the placeholder', async ({ page }) => {
    const api = await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');

    // Given: the sign-in form
    // When: valid credentials are submitted with Enter
    await login.fillCredentials(USER.username, PASSWORD);
    await login.submitWithEnter();

    // Then: the placeholder shows the signed-in user, with no error
    await expect(home.heading()).toBeVisible();
    await expect(home.signedInLine(USER.username)).toBeVisible();
    await expect(login.errorPanel()).toHaveCount(0);
    expect(api.count('login')).toBe(1);
    expect(JSON.parse(api.last('login')?.body ?? '{}')).toEqual({ username: USER.username, password: PASSWORD });
  });

  test('clicking Sign in with valid credentials reaches the placeholder', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');

    // Given: the sign-in form
    // When: valid credentials are submitted with the button
    await login.signIn(USER.username, PASSWORD);

    // Then: the placeholder is shown
    await expect(home.heading()).toBeVisible();
    await expect(home.signedInLine(USER.username)).toBeVisible();
  });

  test('reloading the placeholder keeps the session', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.signIn(USER.username, PASSWORD);
    await expect(home.heading()).toBeVisible();

    // When: the page is reloaded
    await page.reload();

    // Then: the placeholder is still shown
    await expect(home.heading()).toBeVisible();
    await expect(home.signedInLine(USER.username)).toBeVisible();
  });

  test('signed-in visitor opening the sign-in URL is forwarded to the placeholder', async ({ page }) => {
    await mockAuthApi(page, { me: (route) => json(route, 200, USER) });
    const login = new LoginPage(page);
    const home = new HomePage(page);

    // Given: an existing session
    // When: opening the sign-in URL
    await login.goto('/login');

    // Then: forwarded to the placeholder
    await expect(home.heading()).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test('sign out (204) returns to sign-in and sends the CSRF token rotated at login', async ({ page }) => {
    const api = await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.signIn(USER.username, PASSWORD);
    await expect(home.heading()).toBeVisible();

    // When: signing out
    await home.signOut();

    // Then: back on sign-in, with no confirm dialog and no error
    await expect(login.heading()).toBeVisible();
    await expect(login.usernameField()).toBeFocused();
    await expect(home.alert()).toHaveCount(0);

    // And: the logout request carried the token rotated at login, not the first one
    expect(api.count('logout')).toBe(1);
    const logout = api.last('logout');
    expect(logout?.headers['x-csrftoken']).toBe(CSRF_ROTATED);
    expect(logout?.headers['x-csrftoken']).not.toBe(CSRF_FIRST);
  });

  test('Back after sign-out does not show the placeholder', async ({ page }) => {
    await mockAuthApi(page);
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');
    await login.signIn(USER.username, PASSWORD);
    await expect(home.heading()).toBeVisible();
    // A second load of the placeholder under a different URL adds a history entry that shows it.
    // (A same-URL goto would replace the entry instead of adding one.)
    await page.goto('/?visit=2');
    await expect(home.heading()).toBeVisible();
    await home.signOut();
    await expect(login.heading()).toBeVisible();

    // When: navigating Back
    await page.goBack();

    // Then: the session check runs again and the sign-in screen is shown, not the placeholder
    await expect(page).toHaveURL(/\/login$/);
    await expect(login.heading()).toBeVisible();
    await expect(home.heading()).toHaveCount(0);
  });
});
