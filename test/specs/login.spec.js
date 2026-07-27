import LoginPage from '../pages/LoginPage.js';

const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';

describe('OrangeHRM Login', () => {
  // Same browser session is reused across its; clear auth so each case starts on login
  beforeEach(async () => {
    await LoginPage.clearSession();
  });

  it('should launch the website and open the login page', async () => {
    await LoginPage.open();
    await LoginPage.expectLoginPageLoaded();
    await expect(LoginPage.orangeHrmLogo).toBeDisplayed();
    await expect(browser).toHaveTitle(expect.stringContaining('OrangeHRM'));
  });

  it('should login successfully with valid credentials', async () => {
    await LoginPage.open();
    await LoginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(browser).toHaveUrl(expect.stringContaining('dashboard/index'));
    await expect($('h6=Dashboard')).toBeDisplayed();
  });

  it('should show error for invalid credentials', async () => {
    await LoginPage.open();
    await LoginPage.login('InvalidUser', 'WrongPassword');
    await expect(LoginPage.errorAlert).toBeDisplayed();
    await expect(LoginPage.errorAlert).toHaveText('Invalid credentials');
    await expect(browser).toHaveUrl(expect.stringContaining('auth/login'));
  });

  it('should show required field validation when credentials are empty', async () => {
    await LoginPage.open();
    await LoginPage.loginButton.click();
    const requiredMessages = await $$('span=Required');
    await expect(requiredMessages).toBeElementsArrayOfSize(2);
  });

  it('should navigate to forgot password page', async () => {
    await LoginPage.open();
    await LoginPage.forgotPasswordLink.click();
    await expect(browser).toHaveUrl(expect.stringContaining('auth/requestPasswordResetCode'));
    await expect($('h6=Reset Password')).toBeDisplayed();
  });
});
