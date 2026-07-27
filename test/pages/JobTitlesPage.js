class JobTitlesPage {
  get adminMenu() {
    return $('a*=Admin');
  }

  get jobTopMenu() {
    // OrangeHRM topbar tab label
    return $('//nav[contains(@class,"oxd-topbar-body-nav")]//span[normalize-space()="Job"]');
  }

  get jobTitlesMenuItem() {
    return $('//ul[contains(@class,"oxd-dropdown-menu")]//a[normalize-space()="Job Titles"]');
  }

  get jobTitlesHeading() {
    return $('h6=Job Titles');
  }

  get addButton() {
    return $('button*=Add');
  }

  get successToast() {
    return $('.oxd-toast*=Successfully Saved');
  }

  jobTitleRow(jobTitle) {
    return $(`//div[contains(@class,"oxd-table-card") and contains(., "${jobTitle}")]`);
  }

  async openJobTitles() {
    // Direct navigation is more stable than topbar CSS/XPath quirks
    await browser.url('/web/index.php/admin/viewJobTitleList');
    await this.jobTitlesHeading.waitForDisplayed({ timeout: 20000 });
    await expect(browser).toHaveUrl(expect.stringContaining('admin/viewJobTitleList'));
  }

  async openJobTitlesViaMenu() {
    await this.adminMenu.click();
    await expect(browser).toHaveUrl(expect.stringContaining('/admin/'));
    await this.jobTopMenu.waitForClickable({ timeout: 10000 });
    await this.jobTopMenu.click();
    await this.jobTitlesMenuItem.waitForClickable({ timeout: 10000 });
    await this.jobTitlesMenuItem.click();
    await expect(browser).toHaveUrl(expect.stringContaining('admin/viewJobTitleList'));
    await expect(this.jobTitlesHeading).toBeDisplayed();
  }

  async clickAdd() {
    await this.addButton.click();
    await expect(browser).toHaveUrl(expect.stringContaining('admin/saveJobTitle'));
  }

  async expectSavedSuccessfully() {
    await browser.waitUntil(
      async () => {
        const onList = (await browser.getUrl()).includes('admin/viewJobTitleList');
        const toast = await this.successToast.isDisplayed().catch(() => false);
        return onList || toast;
      },
      { timeout: 15000, timeoutMsg: 'Job title save success not detected' }
    );
    await expect(browser).toHaveUrl(expect.stringContaining('admin/viewJobTitleList'));
    await expect(this.jobTitlesHeading).toBeDisplayed();
  }

  async expectJobTitleInTable(jobTitle) {
    await expect(this.jobTitleRow(jobTitle)).toBeDisplayed();
  }
}

export default new JobTitlesPage();
