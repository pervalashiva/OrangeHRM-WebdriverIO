class AdminPage {
  get adminMenu() {
    return $('a*=Admin');
  }

  get addButton() {
    return $('button*=Add');
  }

  get systemUsersHeading() {
    return $('h5=System Users');
  }

  get searchButton() {
    return $('button=Search');
  }

  get successToast() {
    return $('.oxd-toast*=Successfully Saved');
  }

  get deletedToast() {
    return $('.oxd-toast*=Successfully Deleted');
  }

  get confirmDeleteButton() {
    return $('button=Yes, Delete');
  }

  get noRecordsInTable() {
    return $('span.oxd-text*=No Records Found');
  }

  userRow(username) {
    return $(`//div[contains(@class,"oxd-table-card") and contains(., "${username}")]`);
  }

  async openAdminModule() {
    await this.adminMenu.click();
    await expect(browser).toHaveUrl(expect.stringContaining('admin/viewSystemUsers'));
    await expect(this.systemUsersHeading).toBeDisplayed();
  }

  async clickAdd() {
    await this.addButton.click();
    await expect(browser).toHaveUrl(expect.stringContaining('admin/saveSystemUser'));
  }

  async expectSavedSuccessfully() {
    await browser.waitUntil(
      async () => {
        const onList = (await browser.getUrl()).includes('admin/viewSystemUsers');
        const toast = await this.successToast.isDisplayed().catch(() => false);
        return onList || toast;
      },
      { timeout: 15000, timeoutMsg: 'Save success not detected' }
    );
    await expect(browser).toHaveUrl(expect.stringContaining('admin/viewSystemUsers'));
    await expect(this.systemUsersHeading).toBeDisplayed();
  }

  async searchUser(username) {
    const groups = await $$('.oxd-input-group');
    let usernameField;
    for (const group of groups) {
      const text = await group.getText();
      if (text.includes('Username')) {
        usernameField = group.$('input.oxd-input');
        break;
      }
    }
    await usernameField.clearValue();
    await usernameField.setValue(username);
    await this.searchButton.click();
    await browser.pause(1000);
  }

  async expectUserInTable(username) {
    await expect(this.userRow(username)).toBeDisplayed();
  }

  async expectUserNotInTable(username) {
    await expect(this.noRecordsInTable).toBeDisplayed();
    await expect(this.userRow(username)).not.toBeDisplayed();
  }

  async openEditForUser(username) {
    await this.userRow(username).$('.bi-pencil-fill').click();
    await expect(browser).toHaveUrl(expect.stringContaining('admin/saveSystemUser'));
    await expect($('h6=Edit User')).toBeDisplayed();
  }

  async deleteUser(username) {
    await this.userRow(username).$('.bi-trash').click();
    await this.confirmDeleteButton.waitForDisplayed();
    await this.confirmDeleteButton.click();
    await browser.waitUntil(
      async () =>
        (await this.deletedToast.isDisplayed().catch(() => false)) ||
        (await this.noRecordsInTable.isDisplayed().catch(() => false)),
      { timeout: 15000, timeoutMsg: 'Delete success not detected' }
    );
  }
}

export default new AdminPage();
