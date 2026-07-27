# OrangeHRM WebdriverIO Automation

Independent **WebdriverIO + JavaScript** UI automation for the [OrangeHRM demo](https://opensource-demo.orangehrmlive.com/web/index.php/auth/login), with **Allure** reporting and Page Object Model.

This repository is standalone and is **not linked** to any Playwright project.

## Stack

| Item | Choice |
|------|--------|
| Tool | WebdriverIO |
| Language | JavaScript (ESM) |
| Framework | Mocha |
| Pattern | Page Object Model |
| Reports | Allure |
| Browser | Chrome |

## Setup

Requires **Node.js 20+**.

```bash
npm install
```

## Run tests

```bash
# Full suite (headless)
npm test

# Headed
npm run test:headed

# Individual suites
npm run test:login
npm run test:add-user
npm run test:add-job-title
```

## Allure reports

```bash
npm run allure:generate
npm run allure:open
# or
npm run allure:report
```

## Test coverage (same scenarios as the prior Web testing suite)

| Spec | Coverage |
|------|----------|
| `login.spec.js` | Launch login, valid/invalid login, empty validation, forgot password |
| `admin-add-user.spec.js` | Add → search → edit status → search → delete |
| `admin-add-job-title.spec.js` | Add job title + dummy file upload + verify |

Demo credentials: `Admin` / `admin123`

## English UI

OrangeHRM OS 5.9 has no login language dropdown. Tests rewrite `/core/i18n/messages` to `locale=en_US` via Chrome DevTools request interception in `wdio.conf.js`.

## Project structure

```
wdio.conf.js                 # WebdriverIO + Allure config
test/pages/                  # Page Objects
test/specs/                  # Mocha specs
test-data/                   # Dummy upload file
.github/workflows/wdio.yml   # CI: suite / individual + Allure artifacts
```

## GitHub Actions

**Actions → WebdriverIO Tests → Run workflow**

Choose `all`, `login`, `add-user`, or `add-job-title`, then download `allure-report-*` artifacts.
