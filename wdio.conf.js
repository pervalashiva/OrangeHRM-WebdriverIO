import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import allureReporter from '@wdio/allure-reporter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const headless = process.env.HEADLESS !== 'false';
const BASE = 'https://opensource-demo.orangehrmlive.com';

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
  baseUrl: BASE,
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
   * Force English UI without puppeteer-core:
   * mock /core/i18n/messages with the en_US payload.
   */
  before: async () => {
    await browser.setWindowSize(1920, 1080);

    try {
      const response = await fetch(`${BASE}/web/index.php/core/i18n/messages?locale=en_US`);
      const englishMessages = await response.json();
      const mock = await browser.mock(/\/core\/i18n\/messages/);
      mock.respond({
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: englishMessages,
      });
    } catch (error) {
      console.warn('[wdio] Could not mock English i18n messages:', error.message);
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
