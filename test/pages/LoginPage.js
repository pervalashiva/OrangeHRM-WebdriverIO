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

  get userDropdown() {
    return $('.oxd-userdropdown-tab');
  }

  get logoutLink() {
    return $('a=Logout');
  }

  /**
   * Clear auth so /auth/login shows the form instead of redirecting to Dashboard.
   */
  async clearSession() {
    await browser.deleteCookies();
    await browser.execute(() => {
      try {
        window.localStorage.clear();
        window.sessionStorage.clear();
      } catch {
        // ignore if storage is inaccessible
      }
    });
  }

  async logoutIfNeeded() {
    const url = await browser.getUrl();
    if (url.includes('/auth/login')) return;

    if (await this.userDropdown.isDisplayed().catch(() => false)) {
      await this.userDropdown.click();
      if (await this.logoutLink.isDisplayed().catch(() => false)) {
        await this.logoutLink.click();
        await this.usernameInput.waitForDisplayed({ timeout: 15000 }).catch(() => undefined);
      }
    }
  }

  async open() {
    // After a successful login in the same session, OrangeHRM keeps cookies and
    // redirects /auth/login -> dashboard. Always start from a logged-out state.
    await this.clearSession();
    await browser.url('/web/index.php/auth/login');

    const onLogin = await this.usernameInput
      .waitForDisplayed({ timeout: 10000 })
      .then(() => true)
      .catch(() => false);

    if (!onLogin) {
      await this.logoutIfNeeded();
      await this.clearSession();
      await browser.url('/web/index.php/auth/login');
      await this.usernameInput.waitForDisplayed({ timeout: 30000 });
    }

    await this.loginButton.waitForClickable({ timeout: 15000 });

    await browser.waitUntil(
      async () => (await this.usernameInput.getAttribute('placeholder')) === 'Username',
      {
        timeout: 20000,
        timeoutMsg: 'Login page did not load in English (Username placeholder missing)',
      }
    );
  }

  async login(username, password) {
    // Shared demo sometimes returns CSRF on first submit; wait for result, then retry.
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.usernameInput.setValue(username);
      await this.passwordInput.setValue(password);
      await this.loginButton.click();

      await browser.waitUntil(
        async () => {
          const url = await browser.getUrl();
          if (url.includes('/dashboard')) return true;
          return this.errorAlert.isDisplayed().catch(() => false);
        },
        {
          timeout: 20000,
          timeoutMsg: 'Login did not reach dashboard or show an error alert',
        }
      );

      if ((await browser.getUrl()).includes('/dashboard')) return;

      const alertText = (await this.errorAlert.getText()).trim();
      if (!alertText.includes('CSRF') || attempt === 3) return;

      await this.open();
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
