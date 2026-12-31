// @ts-check
import { test, expect } from '@playwright/test';
import { PASSWORD, USER, json, mockAuthApi } from '../../support/auth-api';
import { LoginPage } from '../../pages/login.page';
import { HomePage } from '../../pages/home.page';

const COPY = {
  invalid: 'Invalid username or password.',
  unreachable: 'Cannot reach Tracewell. Check your connection and try again.',
};

test.describe('Sign-in failures', () => {
  test('wrong credentials show the invalid message and keep the username', async ({ page }) => {
    const api = await mockAuthApi(page);
    const login = new LoginPage(page);
    await login.goto('/');

    // When: wrong password is submitted
    await login.fillCredentials(USER.username, 'wrong');
    await login.submitWithEnter();

    // Then: the message is shown in the alert panel
    await expect(login.errorPanel()).toHaveText(COPY.invalid);
    // And: the username is kept, the password is cleared and focused, and the user stays on sign-in
    await expect(login.usernameField()).toHaveValue(USER.username);
    await expect(login.passwordField()).toHaveValue('');
    await expect(login.passwordField()).toBeFocused();
    await expect(page).toHaveURL(/\/login$/);
    await expect(login.signInButton()).toBeEnabled();
    expect(api.count('login')).toBe(1);
  });

  for (const c of [
    { title: 'empty username and password', user: '', pass: '', message: 'Enter a username and password.', focus: 'username', flags: [true, true] },
    { title: 'empty username', user: '', pass: PASSWORD, message: 'Enter a username.', focus: 'username', flags: [true, false] },
    { title: 'whitespace-only username', user: '   ', pass: PASSWORD, message: 'Enter a username.', focus: 'username', flags: [true, false] },
    { title: 'empty password', user: USER.username, pass: '', message: 'Enter a password.', focus: 'password', flags: [false, true] },
  ]) {
    test(`${c.title} is blocked before any request, with a field message`, async ({ page }) => {
      const api = await mockAuthApi(page);
      const login = new LoginPage(page);
      await login.goto('/');

      // When: the form is submitted with ${c.title}
      await login.fillCredentials(c.user, c.pass);
      await login.submitWithClick();

      // Then: the matching message is shown, no login request is sent
      await expect(login.errorPanel()).toHaveText(c.message);
      expect(api.count('login')).toBe(0);

      // And: the empty field(s) are marked invalid and linked to the panel, and the first one is focused
      const panelId = await login.errorPanel().getAttribute('id');
      const [userInvalid, passInvalid] = c.flags;
      if (userInvalid) {
        await expect(login.usernameField()).toHaveAttribute('aria-invalid', 'true');
        await expect(login.usernameField()).toHaveAttribute('aria-describedby', String(panelId));
      } else {
        await expect(login.usernameField()).not.toHaveAttribute('aria-invalid', 'true');
      }
      if (passInvalid) {
        await expect(login.passwordField()).toHaveAttribute('aria-invalid', 'true');
        await expect(login.passwordField()).toHaveAttribute('aria-describedby', String(panelId));
      } else {
        await expect(login.passwordField()).not.toHaveAttribute('aria-invalid', 'true');
      }
      const focused = c.focus === 'username' ? login.usernameField() : login.passwordField();
      await expect(focused).toBeFocused();
    });
  }

  test('CSRF rejection (403) on login shows the unreachable message and stays on sign-in', async ({ page }) => {
    const api = await mockAuthApi(page, {
      login: (route) => json(route, 403, { detail: 'CSRF Failed: CSRF token missing.' }),
    });
    const login = new LoginPage(page);
    await login.goto('/');

    // When: credentials are submitted and the backend rejects the CSRF token
    await login.signIn(USER.username, PASSWORD);

    // Then: a clear message is shown, with no redirect and no crash
    await expect(login.errorPanel()).toHaveText(COPY.unreachable);
    await expect(page).toHaveURL(/\/login$/);
    await expect(login.heading()).toBeVisible();
    await expect(login.signInButton()).toBeEnabled();
    expect(api.count('login')).toBe(1);
  });

  test('network failure on login shows the unreachable message and re-enables the button', async ({ page }) => {
    await mockAuthApi(page, {
      login: (route) => route.abort(),
    });
    const login = new LoginPage(page);
    const home = new HomePage(page);
    await login.goto('/');

    // When: the connection drops during sign-in
    await login.signIn(USER.username, PASSWORD);

    // Then: the unreachable message is shown, the user stays on sign-in, and can retry
    await expect(login.errorPanel()).toHaveText(COPY.unreachable);
    await expect(home.heading()).toHaveCount(0);
    await expect(login.signInButton()).toBeEnabled();
    await expect(login.passwordField()).toHaveValue('');
  });
});
