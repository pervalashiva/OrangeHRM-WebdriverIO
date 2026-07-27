import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import allureReporter from '@wdio/allure-reporter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const headless = process.env.HEADLESS !== 'false';

export const config = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.js'],
  exclude: [],
  maxInstances: 1,
  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: [
          ...(headless ? ['--headless=new'] : []),
          '--window-size=1920,1080',
          '--disable-gpu',
          '--no-sandbox',
          '--disable-dev-shm-usage',
          '--disable-features=Translate,TranslateUI,PasswordLeakDetection,PasswordManagerOnboarding',
          '--disable-save-password-bubble',
          '--password-store=basic',
          '--lang=en-US',
        ],
        prefs: {
          intl: { accept_languages: 'en-US,en' },
          credentials_enable_service: false,
          'profile.password_manager_enabled': false,
        },
      },
    },
  ],
  logLevel: 'warn',
  bail: 0,
  baseUrl: 'https://opensource-demo.orangehrmlive.com',
  waitforTimeout: 15000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  framework: 'mocha',
  reporters: [
    'spec',
    [
      'allure',
      {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: true,
        disableWebdriverScreenshotsReporting: false,
      },
    ],
  ],
  mochaOpts: {
    ui: 'bdd',
    timeout: 120000,
  },
  /**
   * Force English UI: OrangeHRM OS 5.9 has no login language dropdown.
   * Rewrite /core/i18n/messages requests to locale=en_US via Puppeteer CDP.
   */
  before: async () => {
    await browser.setWindowSize(1920, 1080);

    try {
      const puppeteerBrowser = await browser.getPuppeteer();
      const pages = await puppeteerBrowser.pages();
      const page = pages[0] || (await puppeteerBrowser.newPage());

      await page.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9',
      });

      await page.setRequestInterception(true);
      page.removeAllListeners('request');
      page.on('request', (request) => {
        try {
          const url = request.url();
          if (url.includes('/core/i18n/messages')) {
            const rewritten = new URL(url);
            rewritten.searchParams.set('locale', 'en_US');
            request.continue({ url: rewritten.toString() });
            return;
          }
          request.continue();
        } catch {
          // ignore already-handled requests
        }
      });
    } catch (error) {
      console.warn(
        '[wdio] Could not enable i18n request interception (English may depend on demo default):',
        error.message
      );
    }
  },
  afterTest: async function (_test, _context, { error }) {
    if (!error) return;
    const shotsDir = path.join(__dirname, 'test-results');
    if (!fs.existsSync(shotsDir)) fs.mkdirSync(shotsDir, { recursive: true });
    const file = path.join(shotsDir, `${Date.now()}-failed.png`);
    await browser.saveScreenshot(file);
    allureReporter.addAttachment('Screenshot on failure', fs.readFileSync(file), 'image/png');
  },
};
