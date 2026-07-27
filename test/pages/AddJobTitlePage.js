import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class AddJobTitlePage {
  get heading() {
    return $('h6=Add Job Title');
  }

  get jobTitleInput() {
    return $$('.oxd-input-group').then(async (groups) => {
      for (const group of groups) {
        const text = await group.getText();
        if (text.includes('Job Title')) return group.$('input');
      }
      throw new Error('Job Title input not found');
    });
  }

  get jobDescriptionInput() {
    return $('textarea[placeholder="Type description here"]');
  }

  get noteInput() {
    return $('textarea[placeholder="Add note"]');
  }

  get fileInput() {
    return $('input[type="file"]');
  }

  get saveButton() {
    return $('button=Save');
  }

  async expectFormVisible() {
    await expect(this.heading).toBeDisplayed();
    await expect(this.saveButton).toBeDisplayed();
  }

  async getJobTitleField() {
    const groups = await $$('.oxd-input-group');
    for (const group of groups) {
      const text = await group.getText();
      if (text.includes('Job Title')) {
        return group.$('input');
      }
    }
    throw new Error('Job Title input not found');
  }

  async fillDetails({ jobTitle, jobDescription, note, specificationFilePath }) {
    const titleField = await this.getJobTitleField();
    await titleField.setValue(jobTitle);

    if (jobDescription) {
      await this.jobDescriptionInput.setValue(jobDescription);
    }

    if (specificationFilePath) {
      const absolute = path.isAbsolute(specificationFilePath)
        ? specificationFilePath
        : path.resolve(__dirname, '../../', specificationFilePath);
      await this.fileInput.addValue(absolute);
    }

    if (note) {
      await this.noteInput.setValue(note);
    }
  }

  async save() {
    await this.saveButton.click();
  }
}

export default new AddJobTitlePage();
