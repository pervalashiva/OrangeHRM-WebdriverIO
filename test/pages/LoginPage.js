class LoginPage {
  get usernameInput() {
    return $('input[name="username"]');
  }

  get passwordInput() {
    return $('input[name="password"]');
  }

  get loginButton() {
    return $('button[type="submit"]');
  }

  get loginTitle() {
    return $('h5=Login');
  }

  get orangeHrmLogo() {
    return $('img[alt="company-branding"]');
  }

  get errorAlert() {
    return $('.oxd-alert-content-text');
  }

  get forgotPasswordLink() {
    return $('*=Forgot your password');
  }

  get csrfError() {
    return $('*=CSRF token validation failed');
  }

  async open() {
    await browser.url('/web/index.php/auth/login');
    await this.loginButton.waitForDisplayed({ timeout: 30000 });
    await expect(this.usernameInput).toHaveAttribute('placeholder', 'Username');
  }

  async login(username, password) {
    await this.usernameInput.setValue(username);
    await this.passwordInput.setValue(password);
    await this.loginButton.click();

    if (await this.csrfError.isDisplayed().catch(() => false)) {
      await this.open();
      await this.usernameInput.setValue(username);
      await this.passwordInput.setValue(password);
      await this.loginButton.click();
    }
  }

  async expectLoginPageLoaded() {
    await expect(browser).toHaveUrl(expect.stringContaining('auth/login'));
    await expect(this.loginTitle).toBeDisplayed();
    await expect(this.usernameInput).toBeDisplayed();
    await expect(this.passwordInput).toBeDisplayed();
    await expect(this.loginButton).toBeDisplayed();
  }
}

export default new LoginPage();
