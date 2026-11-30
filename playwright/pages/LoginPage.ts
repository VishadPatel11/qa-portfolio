import { expect, Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  readonly accountMenu: Locator;
  readonly logoutButton: Locator;
  readonly loginMenuButton: Locator;

  // Mobile navigation keeps account actions in the side drawer.
  readonly sidenavButton: Locator;
  readonly sidenavLogout: Locator;
  readonly sidenavLogin: Locator;

  constructor(private readonly page: Page) {
    this.email = page.locator('#email');
    this.password = page.locator('#password');
    this.submit = page.locator('#loginButton');
    this.error = page.locator('.error');
    this.accountMenu = page.locator('#navbarAccount');
    this.logoutButton = page.locator('#navbarLogoutButton');
    this.loginMenuButton = page.locator('#navbarLoginButton');

    this.sidenavButton = page.getByRole('button', { name: 'Open Sidenav' });
    const sideNav = page.locator('mat-sidenav');
    this.sidenavLogout = sideNav.getByText('Logout', { exact: true });
    this.sidenavLogin = sideNav.getByText('Login', { exact: true });
  }

  /** Opens the account options and returns true when using the desktop menu. */
  private async openAccountOptions(): Promise<boolean> {
    if (await this.accountMenu.isVisible()) {
      await this.accountMenu.click();
      return true;
    }
    await expect(this.sidenavButton).toBeVisible();
    await this.sidenavButton.click();
    return false;
  }

  async goto() {
    await this.page.goto('/#/login');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  /** Logged in = the Account menu offers "Logout". */
  async expectLoggedIn() {
    await expect(this.page).not.toHaveURL(/\/login/);
    const isDesktop = await this.openAccountOptions();
    await expect(isDesktop ? this.logoutButton : this.sidenavLogout).toBeVisible();
    await this.page.keyboard.press('Escape');
  }

  /** Logged out = still on the login page, and the Account menu offers "Login". */
  async expectLoggedOut() {
    await expect(this.page).toHaveURL(/\/login/);
    const isDesktop = await this.openAccountOptions();
    await expect(isDesktop ? this.loginMenuButton : this.sidenavLogin).toBeVisible();
    await expect(isDesktop ? this.logoutButton : this.sidenavLogout).toBeHidden();
    await this.page.keyboard.press('Escape');
  }
}