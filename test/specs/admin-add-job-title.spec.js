import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LoginPage from '../pages/LoginPage.js';
import JobTitlesPage from '../pages/JobTitlesPage.js';
import AddJobTitlePage from '../pages/AddJobTitlePage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPEC_FILE = path.join(__dirname, '../../test-data/job-specification.txt');

const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';

function ensureDummySpecificationFile() {
  const dir = path.dirname(SPEC_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(SPEC_FILE)) {
    fs.writeFileSync(
      SPEC_FILE,
      `OrangeHRM WebdriverIO dummy job specification\nGenerated at ${new Date().toISOString()}\n`,
      'utf8'
    );
  }
}

describe('OrangeHRM Admin - Add Job Title', () => {
  it('should add a job title with details, file upload, save and verify', async () => {
    ensureDummySpecificationFile();

    const uniqueJobTitle = `Auto Job Title ${Date.now()}`;

    await LoginPage.open();
    await LoginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(browser).toHaveUrl(expect.stringContaining('dashboard/index'));

    await JobTitlesPage.openJobTitles();
    await JobTitlesPage.clickAdd();
    await AddJobTitlePage.expectFormVisible();
    await AddJobTitlePage.fillDetails({
      jobTitle: uniqueJobTitle,
      jobDescription: 'Automated job description created by WebdriverIO.',
      note: 'Dummy note for job title automation.',
      specificationFilePath: SPEC_FILE,
    });
    await AddJobTitlePage.save();
    await JobTitlesPage.expectSavedSuccessfully();
    await JobTitlesPage.expectJobTitleInTable(uniqueJobTitle);
  });
});
