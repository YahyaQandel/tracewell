// @ts-check
/** Placeholder home screen at /. Locators stay private to the page object. */
export class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  heading() {
    return this.page.getByRole('heading', { name: 'You are logged in' });
  }

  /** @param {string} username */
  signedInLine(username) {
    return this.page.getByText(`Signed in as ${username}`, { exact: true });
  }

  /** Header username. Exact match so it does not also hit the "Signed in as" line. @param {string} username */
  headerUsername(username) {
    return this.page.getByText(username, { exact: true });
  }

  /** Full-width button on desktop, icon button labelled "Sign out" below 480px. */
  signOutButton() {
    return this.page.getByRole('button', { name: 'Sign out' });
  }

  /** Sign-out failure bar. */
  alert() {
    return this.page.getByRole('alert');
  }

  async signOut() {
    await this.signOutButton().click();
  }
}
