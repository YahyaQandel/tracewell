// @ts-check
/** Sign-in screen at /login. Locators stay private to the page object. */
export class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** @param {string} [path] */
  async goto(path = '/') {
    await this.page.goto(path);
  }

  heading() {
    return this.page.getByRole('heading', { name: 'Sign in' });
  }

  usernameField() {
    return this.page.getByLabel('Username');
  }

  passwordField() {
    return this.page.getByLabel('Password');
  }

  signInButton() {
    return this.page.getByRole('button', { name: 'Sign in' });
  }

  /** Error panel. Hidden (and so absent from the a11y tree) when empty. */
  errorPanel() {
    return this.page.getByRole('alert');
  }

  /** @param {string} username @param {string} password */
  async fillCredentials(username, password) {
    await this.usernameField().fill(username);
    await this.passwordField().fill(password);
  }

  /** @param {string} username @param {string} password */
  async signIn(username, password) {
    await this.fillCredentials(username, password);
    await this.signInButton().click();
  }

  async submitWithEnter() {
    await this.passwordField().press('Enter');
  }

  async submitWithClick() {
    await this.signInButton().click();
  }

  /** Computed style of body, for the body-reset check. */
  async bodyStyle() {
    return this.page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return { margin: style.margin, backgroundColor: style.backgroundColor };
    });
  }

  /** @returns {Promise<string>} */
  async errorFontFamily() {
    return this.errorPanel().evaluate((el) => getComputedStyle(el).fontFamily);
  }
}
