class AddUserPage {
  get addUserHeading() {
    return $('h6=Add User');
  }

  get editUserHeading() {
    return $('h6=Edit User');
  }

  get employeeNameInput() {
    return $('input[placeholder="Type for hints..."]');
  }

  get passwordInputs() {
    return $$('input[type="password"]');
  }

  get saveButton() {
    return $('button=Save');
  }

  async expectAddUserFormVisible() {
    await expect(this.addUserHeading).toBeDisplayed();
    await expect(this.employeeNameInput).toBeDisplayed();
    await expect(this.saveButton).toBeDisplayed();
  }

  async expectEditUserFormVisible() {
    await expect(this.editUserHeading).toBeDisplayed();
    await expect(this.saveButton).toBeDisplayed();
  }

  async selectDropdownByLabel(label, option) {
    const groups = await $$('.oxd-input-group');
    let field;
    for (const group of groups) {
      const text = await group.getText();
      if (text.includes(label)) {
        field = group;
        break;
      }
    }
    if (!field) throw new Error(`Dropdown not found for label: ${label}`);
    await field.$('.oxd-select-text').click();
    await $(`div[role="option"]*=${option}`).click();
  }

  async selectEmployee(hint) {
    await this.employeeNameInput.click();
    await this.employeeNameInput.clearValue();
    await this.employeeNameInput.setValue(hint);
    await $('.oxd-autocomplete-dropdown').waitForDisplayed({ timeout: 15000 });
    const options = await $$('.oxd-autocomplete-option');
    for (const opt of options) {
      const text = await opt.getText();
      if (!/Searching|No Records Found/i.test(text)) {
        await opt.click();
        return;
      }
    }
    throw new Error('No employee autocomplete option found');
  }

  async getUsernameField() {
    const groups = await $$('.oxd-input-group');
    for (const group of groups) {
      const label = await group.$('label').getText().catch(() => '');
      if (label.includes('Username')) {
        return group.$('input');
      }
    }
    throw new Error('Username field not found');
  }

  async fillUserDetails({ userRole, employeeNameHint, status, username, password }) {
    await this.selectDropdownByLabel('User Role', userRole);
    await this.selectEmployee(employeeNameHint);
    await this.selectDropdownByLabel('Status', status);
    const usernameField = await this.getUsernameField();
    await usernameField.setValue(username);
    const passwords = await this.passwordInputs;
    await passwords[0].setValue(password);
    await passwords[1].setValue(password);
  }

  async updateStatus(status) {
    await this.selectDropdownByLabel('Status', status);
  }

  async save() {
    await this.saveButton.click();
  }
}

export default new AddUserPage();
