# Playwright JavaScript Automation Framework (POM)

Production-ready Playwright Test framework using JavaScript (Node.js), Page Object Model, custom fixtures, environment configuration, and GitHub Actions CI.

## Folder Structure

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml
├── config/
│   └── env.js
├── fixtures/
│   └── test.fixture.js
├── pages/
│   ├── base.page.js
│   └── login.page.js
├── reports/
│   └── .gitkeep
├── test-data/
│   └── users.json
├── tests/
│   └── login.spec.js
├── utils/
│   └── random-data.js
├── .env.example
├── .gitignore
├── package.json
├── playwright.config.js
└── README.md
```

## Prerequisites

- Node.js 18+
- npm 9+
- Visual Studio Code

## Setup

1. Install dependencies:
   - `npm install`
2. Install Playwright browsers:
   - `npx playwright install`
3. Create environment file:
   - Copy `.env.example` to `.env`
   - Update values if needed

## Run Tests

- Headless run (all projects):
  - `npm test`
- Headed run:
  - `npm run headed`
- Debug mode:
  - `npm run debug`
- Open HTML report:
  - `npm run report`

## Framework Highlights

- JavaScript Playwright Test setup (no TypeScript)
- Page Object Model with reusable base page
- Custom fixture for page object and test data injection
- Multi-browser execution (Chromium, Firefox, WebKit)
- Parallel execution enabled
- Retry logic (CI and local)
- Screenshot on failure
- Video retained on failure
- Trace captured on first retry
- HTML reporting in `reports/html`
- Environment config via `.env`

## VS Code Extensions (Recommended)

- Playwright Test for VSCode (`ms-playwright.playwright`)
- ESLint (`dbaeumer.vscode-eslint`)
- DotENV (`mikestead.dotenv`)

## CI

GitHub Actions workflow is available at `.github/workflows/playwright.yml` and runs on push + pull request.

## Notes

- Base URL defaults to `https://www.saucedemo.com`
- Update selectors and page objects as your product evolves
- Add more fixtures and utilities as your test suite scales
