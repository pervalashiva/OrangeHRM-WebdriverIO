import LoginPage from '../pages/LoginPage.js';
import AdminPage from '../pages/AdminPage.js';
import AddUserPage from '../pages/AddUserPage.js';

const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';

describe('OrangeHRM Admin - Add User', () => {
  it('should add, search, edit, search again and delete a system user', async () => {
    const uniqueUsername = `autoU${Date.now()}`;
    const password = 'Test@1234';

    await LoginPage.open();
    await LoginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(browser).toHaveUrl(expect.stringContaining('dashboard/index'));
    await expect($('h6=Dashboard')).toBeDisplayed();

    await AdminPage.openAdminModule();
    await AdminPage.clickAdd();
    await AddUserPage.expectAddUserFormVisible();
    await AddUserPage.fillUserDetails({
      userRole: 'ESS',
      employeeNameHint: 'Ranga',
      status: 'Enabled',
      username: uniqueUsername,
      password,
    });
    await AddUserPage.save();
    await AdminPage.expectSavedSuccessfully();

    await AdminPage.searchUser(uniqueUsername);
    await AdminPage.expectUserInTable(uniqueUsername);
    await expect(AdminPage.userRow(uniqueUsername)).toHaveText(expect.stringContaining('ESS'));
    await expect(AdminPage.userRow(uniqueUsername)).toHaveText(expect.stringContaining('Enabled'));

    await AdminPage.openEditForUser(uniqueUsername);
    await AddUserPage.expectEditUserFormVisible();
    await AddUserPage.updateStatus('Disabled');
    await AddUserPage.save();
    await AdminPage.expectSavedSuccessfully();

    await AdminPage.searchUser(uniqueUsername);
    await AdminPage.expectUserInTable(uniqueUsername);
    await expect(AdminPage.userRow(uniqueUsername)).toHaveText(expect.stringContaining('Disabled'));

    await AdminPage.deleteUser(uniqueUsername);
    await AdminPage.searchUser(uniqueUsername);
    await AdminPage.expectUserNotInTable(uniqueUsername);
  });
});
