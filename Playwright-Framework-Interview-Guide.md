# Playwright Framework - Complete Interview Guide

> **Application Under Test:** https://www.saucedemo.com/
> **Language:** JavaScript | **Test Runner:** Playwright Test | **Pattern:** Page Object Model
> **CI/CD:** GitHub Actions | **Report:** Playwright HTML Reporter

---

## Table of Contents

1. Framework Architecture Overview
2. File-by-File Walkthrough
3. Page Object Classes (Detailed)
4. Fixtures & Dependency Injection
5. Test Specs (Detailed)
6. Configuration Layer
7. CI/CD Pipeline
8. Locator Strategies Used
9. Key Playwright Concepts
10. Frequently Asked Interview Questions

---

## 1. Framework Architecture Overview

```
project-root/
│
├── config/
│   └── env.js                  ← Environment config loader (dotenv)
│
├── fixtures/
│   └── test.fixture.js         ← Custom fixtures (DI for page objects + test data)
│
├── pages/
│   ├── base.page.js            ← Abstract base class (shared navigation helpers)
│   ├── login.page.js           ← LoginPage class (login form interactions)
│   ├── home.page.js            ← InventoryPage class (product listing, sort, cart badge)
│   ├── product.page.js         ← ProductPage class (product detail interactions)
│   ├── cart.page.js            ← CartPage class (cart item management)
│   └── checkout.page.js        ← CheckoutPage class (3-step checkout flow)
│
├── test-data/
│   └── users.json              ← External test data (valid/invalid users)
│
├── tests/
│   ├── login.spec.js           ← 5 login tests
│   ├── inventory.spec.js       ← 8 inventory tests
│   ├── product.spec.js         ← 5 product detail tests
│   ├── cart.spec.js            ← 5 cart tests
│   ├── checkout.spec.js        ← 5 checkout tests
│   └── e2e-purchase.spec.js    ← 1 end-to-end purchase test
│
├── utils/
│   └── random-data.js          ← Utility for random test data generation
│
├── .env                        ← Local env overrides (gitignored)
├── .github/workflows/
│   └── playwright.yml          ← CI/CD pipeline with environment parameter
├── playwright.config.js        ← Central Playwright configuration
└── package.json                ← Dependencies and npm scripts
```

**How it flows:**
1. `playwright.config.js` reads `config/env.js` which loads `.env` → sets baseURL
2. Tests import `{ test, expect }` from `fixtures/test.fixture.js`
3. Fixtures inject page objects (instantiated from `pages/`) and test data (from `test-data/`)
4. Tests use page object methods — they never touch selectors directly
5. CI workflow triggers tests, captures results, uploads HTML report as artifact

---

## 2. File-by-File Walkthrough

---

### 2.1 config/env.js — Environment Configuration

```js
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

module.exports = {
  baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
  defaultUsername: process.env.DEFAULT_USERNAME || 'standard_user',
  defaultPassword: process.env.DEFAULT_PASSWORD || 'secret_sauce'
};
```

**What it does:**
- Uses `dotenv` to load variables from the `.env` file at the project root
- Exports a config object with fallback defaults
- `playwright.config.js` consumes `env.baseURL` so all `page.goto('/')` calls resolve to the right domain

**Why this pattern:**
- Credentials stay out of code (security)
- Switch environments by changing `.env` or CI env vars — zero code changes
- The `||` fallback ensures it works even without a `.env` file

**Interview answer:**
> "We have a three-layer config: `.env` file for local overrides (gitignored), `config/env.js` as a centralized loader with defaults, and `playwright.config.js` consuming it. This lets us switch between QA and Accp environments by just changing an environment variable."

---

### 2.2 test-data/users.json — External Test Data

```json
{
  "validUser": {
    "username": "standard_user",
    "password": "secret_sauce"
  },
  "invalidUser": {
    "username": "locked_out_user",
    "password": "wrong_password"
  }
}
```

**What it does:**
- Stores user credentials as structured JSON
- Imported by the fixture file and exposed as `validUser` and `invalidUser` fixtures

**Why this pattern:**
- Test data is decoupled from test logic
- Easy to add new user roles (e.g., `performanceUser`, `problemUser`)
- Can be swapped per environment if needed

---

### 2.3 utils/random-data.js — Utility Functions

```js
function randomString(prefix = 'user') {
  const token = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${token}`;
}

function randomEmail() {
  return `${randomString('qa')}@example.test`;
}
```

**What it does:**
- Generates random strings and emails for tests that need unique data (e.g., registration tests)
- Uses `Math.random().toString(36)` to produce alphanumeric tokens

---

## 3. Page Object Classes (Detailed)

---

### 3.1 BasePage (base.page.js) — The Parent Class

```js
class BasePage {
    constructor(page) {
        this.page = page;
    }

    async navigate(path = '/') {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    }

    async getTitle() {
        return this.page.title();
    }

    async waitForURL(urlPattern) {
        await this.page.waitForURL(urlPattern);
    }
}
```

**Purpose:** Abstract base class that every page object inherits from.

**Key details:**
- `constructor(page)` — Stores the Playwright `page` object. Every child class calls `super(page)` to set this up.
- `navigate(path)` — Wraps `page.goto()` with `waitUntil: 'domcontentloaded'`. All page objects use this instead of calling `goto` directly.
- `getTitle()` — Returns the browser tab title. Used in assertions.
- `waitForURL(urlPattern)` — Waits for navigation to a URL matching a pattern.

**Design principle:** DRY (Don't Repeat Yourself). Navigation logic is written once and inherited by all 5 page classes.

**Interview answer:**
> "BasePage is our abstract parent class. It holds the Playwright page reference and provides shared methods like `navigate()` and `getTitle()`. All page objects extend it, so we write common logic once."

---

### 3.2 LoginPage (login.page.js) — Login Form Interactions

```js
class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.usernameInput = page.locator('#user-name');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.locator('#login-button');
        this.errorMessage = page.locator('[data-test="error"]');
    }
```

**Locators defined:**

| Property | Selector | Element |
|----------|----------|---------|
| `usernameInput` | `#user-name` | Username text field |
| `passwordInput` | `#password` | Password text field |
| `loginButton` | `#login-button` | Login submit button |
| `errorMessage` | `[data-test="error"]` | Error message banner |

**Methods:**

| Method | What it does |
|--------|-------------|
| `goToLogin()` | Navigates to `/` (the login page) |
| `enterUsername(username)` | Fills the username field |
| `enterPassword(password)` | Fills the password field |
| `clickLogin()` | Clicks the login button |
| `login(username, password)` | **Composite method** — does all 4 steps above + waits for redirect to `/inventory.html` |
| `getErrorMessage()` | Returns error message text |
| `isErrorVisible()` | Returns boolean — whether error banner is displayed |

**Key concept — Composite methods:**
> `login()` is a high-level method that chains multiple atomic actions. Tests call `loginPage.login('standard_user', 'secret_sauce')` instead of 4 separate steps. This makes tests clean and readable.

**Interview answer:**
> "LoginPage encapsulates all login form interactions. It has atomic methods like `enterUsername()` and a composite `login()` method that chains them. Selectors use stable IDs like `#user-name` and data-test attributes for the error message."

---

### 3.3 InventoryPage (home.page.js) — Product Listing Page

This is the most feature-rich page object, covering the main product listing after login.

```js
class InventoryPage extends BasePage {
    constructor(page) {
        super(page);
        this.pageTitle = page.locator('.title');
        this.inventoryItems = page.locator('.inventory_item');
        this.inventoryItemNames = page.locator('.inventory_item_name');
        this.inventoryItemPrices = page.locator('.inventory_item_price');
        this.cartBadge = page.locator('.shopping_cart_badge');
        this.cartLink = page.locator('.shopping_cart_link');
        this.burgerMenu = page.locator('#react-burger-menu-btn');
        this.logoutLink = page.locator('#logout_sidebar_link');
        this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    }
```

**Methods:**

| Method | What it does |
|--------|-------------|
| `goToInventory()` | Direct navigation to `/inventory.html` |
| `getPageTitleText()` | Gets the "Products" heading text |
| `getItemCount()` | Returns count of `.inventory_item` elements |
| `addItemToCartByName(name)` | Finds item by name, clicks its "Add to cart" button |
| `removeItemByName(name)` | Finds item by name, clicks its "Remove" button |
| `clickItemByName(name)` | Clicks item name to open detail page |
| `goToCart()` | Clicks the cart icon link |
| `getCartBadgeCount()` | Returns badge text (e.g., "1", "2") |
| `isCartBadgeVisible()` | Returns boolean — badge shown only when items in cart |
| `sortBy(value)` | Selects sort option — values: `az`, `za`, `lohi`, `hilo` |
| `logout()` | Clicks burger menu → clicks logout link |

**Key technique — Dynamic element selection with filter:**
```js
async addItemToCartByName(name) {
    const item = this.page.locator('.inventory_item').filter({ hasText: name });
    await item.locator('button:has-text("Add to cart")').click();
}
```
This uses Playwright's `.filter({ hasText })` to narrow down to the specific product card, then finds the button within it. This avoids brittle index-based selection.

**Interview answer:**
> "InventoryPage handles the main product listing. The key technique is using `.filter({ hasText })` to dynamically select a product card by name, then chaining a locator to find its Add to Cart button. This approach is resilient — it doesn't break if product order changes."

---

### 3.4 ProductPage (product.page.js) — Product Detail Page

```js
class ProductPage extends BasePage {
    constructor(page) {
        super(page);
        this.productName = page.locator('.inventory_details_name');
        this.productDescription = page.locator('.inventory_details_desc');
        this.productPrice = page.locator('.inventory_details_price');
        this.addToCartButton = page.locator('button:has-text("Add to cart")');
        this.removeButton = page.locator('button:has-text("Remove")');
        this.backButton = page.locator('#back-to-products');
    }
```

**Methods:**

| Method | What it does |
|--------|-------------|
| `getProductNameText()` | Returns product name text |
| `getProductPriceText()` | Returns price string (e.g., "$29.99") |
| `getProductDescriptionText()` | Returns description text |
| `addToCart()` | Clicks "Add to cart" — button then changes to "Remove" |
| `removeFromCart()` | Clicks "Remove" button |
| `goBackToProducts()` | Clicks "Back to products" link |

**Key concept — State-changing buttons:**
> On saucedemo.com, the "Add to cart" button transforms into "Remove" after clicking. The page object has separate locators for both states, enabling tests to assert the state change.

**Interview answer:**
> "ProductPage covers the detail view. It handles the state-changing Add to Cart / Remove button by having separate locators for each state. Tests verify the button toggles after adding a product."

---

### 3.5 CartPage (cart.page.js) — Shopping Cart

```js
class CartPage extends BasePage {
    constructor(page) {
        super(page);
        this.cartItems = page.locator('.cart_item');
        this.cartItemNames = page.locator('.inventory_item_name');
        this.cartItemPrices = page.locator('.inventory_item_price');
        this.checkoutButton = page.locator('#checkout');
        this.continueShoppingButton = page.locator('#continue-shopping');
        this.removeButtons = page.locator('button:has-text("Remove")');
    }
```

**Methods:**

| Method | What it does |
|--------|-------------|
| `goToCart()` | Navigates directly to `/cart.html` |
| `getCartItemCount()` | Returns number of items in cart |
| `getItemNameByIndex(index)` | Gets item name by position (0-based) |
| `getItemPriceByIndex(index)` | Gets item price by position |
| `removeItemByIndex(index)` | Removes item by position |
| `clickCheckout()` | Proceeds to checkout step one |
| `continueShopping()` | Goes back to inventory |

**Key technique — Index-based access with .nth():**
```js
async getItemNameByIndex(index) {
    return this.cartItemNames.nth(index).textContent();
}
```
Playwright's `.nth(index)` selects a specific element from a locator that matches multiple elements. Useful when cart has multiple items.

**Interview answer:**
> "CartPage manages the cart view. It uses `.nth(index)` for accessing specific items when multiple products are in the cart, and provides both `clickCheckout()` and `continueShopping()` for navigation flow."

---

### 3.6 CheckoutPage (checkout.page.js) — Three-Step Checkout

This is the most complex page object because it covers three distinct screens in a single class.

```js
class CheckoutPage extends BasePage {
    constructor(page) {
        super(page);
        // Step one - Your Information
        this.firstNameInput = page.locator('#first-name');
        this.lastNameInput = page.locator('#last-name');
        this.postalCodeInput = page.locator('#postal-code');
        this.continueButton = page.locator('#continue');
        this.cancelButton = page.locator('#cancel');
        this.errorMessage = page.locator('[data-test="error"]');

        // Step two - Overview
        this.summaryItems = page.locator('.cart_item');
        this.subtotalLabel = page.locator('.summary_subtotal_label');
        this.taxLabel = page.locator('.summary_tax_label');
        this.totalLabel = page.locator('.summary_total_label');
        this.finishButton = page.locator('#finish');

        // Complete
        this.completeHeader = page.locator('.complete-header');
        this.backHomeButton = page.locator('#back-to-products');
    }
```

**The three screens:**

| Step | URL | Locators used |
|------|-----|---------------|
| Step 1: Your Info | `/checkout-step-one.html` | `firstNameInput`, `lastNameInput`, `postalCodeInput`, `continueButton`, `cancelButton`, `errorMessage` |
| Step 2: Overview | `/checkout-step-two.html` | `summaryItems`, `subtotalLabel`, `taxLabel`, `totalLabel`, `finishButton` |
| Complete | `/checkout-complete.html` | `completeHeader`, `backHomeButton` |

**Methods:**

| Method | What it does |
|--------|-------------|
| `fillInformation(first, last, zip)` | Fills all 3 fields on step one |
| `clickContinue()` | Submits step one form |
| `clickFinish()` | Completes the order on step two |
| `clickCancel()` | Cancels and returns to cart |
| `getCompleteHeaderText()` | Gets "Thank you for your order!" text |
| `getTotalText()` | Gets the total amount string |
| `getErrorMessage()` | Gets validation error on step one |
| `goBackHome()` | Returns to inventory after completion |

**Design decision — Single class for multi-step flow:**
> Instead of creating `CheckoutStepOnePage`, `CheckoutStepTwoPage`, and `CheckoutCompletePage`, we combined them into one class because they represent a single user journey. The locators are organized with comments marking each step.

**Interview answer:**
> "CheckoutPage covers the entire 3-step checkout: information entry, order overview, and confirmation. We kept it as one class since it's a single flow. Locators are grouped by step with comments. The `fillInformation()` composite method fills all three fields at once."

---

## 4. Fixtures & Dependency Injection (test.fixture.js)

```js
const base = require('@playwright/test');
const LoginPage = require('../pages/login.page');
const InventoryPage = require('../pages/home.page');
// ... other imports

const environment = process.env.TEST_ENVIRONMENT || 'QA';

const test = base.test.extend({
  // Auto-fixture: annotates every test with the environment
  _envAnnotation: [async ({}, use, testInfo) => {
    testInfo.annotations.push({ type: 'Environment', description: environment });
    await use();
  }, { auto: true }],

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  // ... productPage, cartPage, checkoutPage

  validUser: async ({}, use) => {
    await use(users.validUser);
  },

  invalidUser: async ({}, use) => {
    await use(users.invalidUser);
  }
});
```

**How fixtures work step by step:**

1. `base.test.extend({...})` creates a custom `test` function with additional fixtures
2. When a test declares `async ({ loginPage, validUser }) =>`, Playwright:
   - Creates a new browser `page` (built-in fixture)
   - Passes `page` to the `loginPage` fixture → creates `new LoginPage(page)`
   - Loads `users.validUser` from JSON
   - Injects both into the test function
3. After the test completes, fixtures are torn down automatically

**The auto-fixture (`_envAnnotation`):**
- The `[fn, { auto: true }]` syntax makes this fixture run for every test without being requested
- It uses `testInfo.annotations.push()` to tag each test with the environment
- This appears in the HTML report under each test's details

**Why fixtures over beforeEach:**
- Fixtures are **lazy** — only created if the test requests them
- Fixtures provide **type-safe** dependency injection
- Fixtures are **composable** — they can depend on each other
- Fixtures are **isolated** — each test gets a fresh instance

**Interview answer:**
> "We extend Playwright's base test with custom fixtures for all page objects and test data. Tests just declare what they need as parameters — Playwright handles creation and cleanup. We also use an auto-fixture to annotate every test with the current environment, which shows up in the HTML report."

---

## 5. Test Specs (Detailed)

---

### 5.1 login.spec.js — 5 Tests

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | Login with valid credentials | URL changes to `/inventory.html` |
| 2 | Locked out user | Error contains "locked out" |
| 3 | Invalid credentials | Error message is visible |
| 4 | Empty username | Error says "Username is required" |
| 5 | Empty password | Error says "Password is required" |

**Pattern used:** No `beforeEach` — each test navigates independently because login is the action being tested.

---

### 5.2 inventory.spec.js — 8 Tests

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | Products title | Title text is "Products" |
| 2 | Item count | Exactly 6 items displayed |
| 3 | Add to cart | Cart badge shows "1" |
| 4 | Remove from cart | Cart badge disappears |
| 5 | Product detail navigation | URL matches `/inventory-item.html` |
| 6 | Sort low to high | First price is "$7.99" |
| 7 | Sort high to low | First price is "$49.99" |
| 8 | Logout | URL returns to saucedemo.com root |

**Pattern used:** `beforeEach` logs in with valid user — all tests need an authenticated session.

---

### 5.3 product.spec.js — 5 Tests

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | Product name | Name is "Sauce Labs Backpack" |
| 2 | Product price | Price is "$29.99" |
| 3 | Product description | Description is non-empty |
| 4 | Add to cart | "Remove" button becomes visible |
| 5 | Back navigation | URL returns to `/inventory.html` |

**Pattern used:** `beforeEach` logs in AND navigates to a specific product — all tests start on the same detail page.

---

### 5.4 cart.spec.js — 5 Tests

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | Empty cart | Item count is 0 |
| 2 | Added item | Count is 1, name matches |
| 3 | Remove item | Count drops to 0 |
| 4 | Continue shopping | URL goes to `/inventory.html` |
| 5 | Proceed to checkout | URL goes to `/checkout-step-one.html` |

---

### 5.5 checkout.spec.js — 5 Tests

| # | Test | What it verifies |
|---|------|-----------------|
| 1 | Empty info error | Error says "First Name is required" |
| 2 | Valid info | URL goes to step two |
| 3 | Order summary | Total label contains "Total:" |
| 4 | Complete order | Header says "Thank you for your order" |
| 5 | Cancel checkout | URL returns to `/cart.html` |

**Pattern used:** `beforeEach` does login + add item + go to cart + click checkout — sets up the checkout starting point.

---

### 5.6 e2e-purchase.spec.js — 1 Test

A full end-to-end test that chains all page objects:

```
Login → Add to Cart → Go to Cart → Checkout → Fill Info → Continue → Finish → Verify "Thank you for your order!"
```

**Interview answer:**
> "This E2E test validates the complete purchase flow using all 5 page objects in sequence. It's the critical happy path — if this passes, the core business flow works."

---

## 6. Configuration (playwright.config.js)

```js
const environment = process.env.TEST_ENVIRONMENT || 'QA';

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30 * 1000,
  metadata: { Environment: environment },
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  use: {
    baseURL: env.baseURL,
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    { name: `chromium [${environment}]`, use: { ...devices['Desktop Chrome'] } },
    { name: `firefox [${environment}]`, use: { ...devices['Desktop Firefox'] } },
    { name: `webkit [${environment}]`, use: { ...devices['Desktop Safari'] } }
  ]
});
```

**Setting-by-setting breakdown:**

| Setting | Value | Why |
|---------|-------|-----|
| `fullyParallel` | `true` | Tests in different files run simultaneously |
| `retries` | 1 local / 2 CI | Handles flaky tests in CI; quick feedback locally |
| `workers` | auto local / 2 CI | Local uses all CPU cores; CI uses 2 for stability |
| `timeout` | 30s | Max time per test before it's marked failed |
| `metadata` | `{ Environment }` | Shown in HTML report header |
| `screenshot` | `only-on-failure` | Saves disk space; captures evidence when needed |
| `video` | `retain-on-failure` | Records always but only keeps failing test videos |
| `trace` | `on-first-retry` | Captures detailed trace on retry — best for debugging |
| `baseURL` | from env.js | All `page.goto('/')` calls resolve to this |

**Interview answer:**
> "The config differentiates between CI and local: more retries and fixed workers in CI, full parallelism locally. We capture screenshots and video only on failure to save resources, and traces on first retry for deep debugging. The environment name is embedded in project names and report metadata."

---

## 7. CI/CD Pipeline (playwright.yml)

```yaml
on:
  push:
    branches: ["**"]
  pull_request:
    branches: ["**"]
  workflow_dispatch:
    inputs:
      environment:
        type: choice
        options: [QA, Accp]
```

**Three triggers:**
1. **push** — runs on every push to any branch
2. **pull_request** — runs on PRs for verification
3. **workflow_dispatch** — manual trigger with environment dropdown

**Pipeline steps:**

| Step | What it does |
|------|-------------|
| Checkout | Clones the repo |
| Setup Node.js | Installs Node 20 with npm cache |
| Install dependencies | `npm ci` (clean install from lockfile) |
| Install browsers | `npx playwright install --with-deps` |
| Run tests | `npx playwright test` with `BASE_URL` and `TEST_ENVIRONMENT` env vars |
| Upload report | Always uploads HTML report (even on failure) with 7-day retention |

**Key detail — `if: always()`:**
> The report upload step uses `if: always()` which means it runs even when the test step fails. This is critical — you need the report most when tests fail.

**Interview answer:**
> "Our CI pipeline runs on push, PR, and manual dispatch. The `workflow_dispatch` has a choice dropdown for QA or Accp environments. We use `npm ci` for deterministic installs, and `if: always()` ensures the HTML report artifact is uploaded even when tests fail."

---

## 8. Locator Strategies Used

| Strategy | Example | Stability | When to use |
|----------|---------|-----------|-------------|
| **ID** | `#user-name`, `#checkout` | Highest | Unique IDs on form elements |
| **data-test** | `[data-test="error"]` | High | Purpose-built test attributes |
| **CSS class** | `.inventory_item`, `.cart_item` | Medium | Selecting groups of elements |
| **Text-based** | `button:has-text("Add to cart")` | Medium | Dynamic button text |
| **Filter + chain** | `.filter({ hasText: name })` | High | Narrowing within containers |
| **nth()** | `.nth(0)` | Low | When index is meaningful |

**Selector priority (best to worst):**
1. ID selectors (`#login-button`)
2. data-test attributes (`[data-test="error"]`)
3. CSS classes (`.inventory_item`)
4. Text-based (`:has-text()`)
5. Index-based (`.nth()`)

**Interview answer:**
> "We follow a selector priority hierarchy: IDs first, then data-test attributes, CSS classes, and text-based selectors as fallback. We avoid XPath entirely. For dynamic selection like 'add this specific product to cart', we use the `.filter({ hasText })` pattern to scope within a parent element."

---

## 9. Key Playwright Concepts

### Assertions
- `expect(page).toHaveURL(regex)` — Verifies current URL
- `expect(locator).toBeVisible()` — Verifies element visibility
- `expect(value).toBe(expected)` — Exact match
- `expect(value).toContain(substring)` — Substring match
- `expect(count).toBeGreaterThan(0)` — Numeric comparison

### Auto-waiting
> Playwright automatically waits for elements to be visible, enabled, and stable before acting. You don't need `sleep()` or explicit waits in most cases.

### Test Isolation
> Each test gets its own browser context. Cookies, localStorage, and state are not shared between tests. This means tests can run in any order without affecting each other.

### Parallelism
> With `fullyParallel: true`, tests in different files run simultaneously across worker processes. This reduces execution time significantly.

### Trace Viewer
> When `trace: 'on-first-retry'` is set, Playwright captures a complete trace (DOM snapshots, network, console) on the first retry. You can open it with `npx playwright show-trace trace.zip` to step through the test action by action.

---

## 10. Frequently Asked Interview Questions

**Q: Why POM over writing selectors in tests?**
> Maintainability. If a selector changes, you update one file, not 20 tests.

**Q: How do you handle dynamic elements?**
> `.filter({ hasText })` to narrow down, `:has-text()` pseudo-class for text matching, and `.nth()` only when strictly needed.

**Q: How do you handle test data?**
> Externalized in JSON files, injected via fixtures. Tests never hardcode data.

**Q: How do you handle different environments?**
> Environment variables set the base URL and environment name. In CI, the workflow_dispatch dropdown sets `TEST_ENVIRONMENT`. Locally, the `.env` file overrides.

**Q: How do you debug failures?**
> Screenshots on failure, video retention on failure, trace capture on first retry. The HTML report bundles all of these.

**Q: How do you run tests in parallel?**
> `fullyParallel: true` in config. Each test gets its own browser context so there's no shared state.

**Q: What's the difference between `npm test` and `npx playwright test --headed`?**
> `npm test` runs headless (no browser UI) for CI. `--headed` opens a visible browser for debugging.

**Q: How do fixtures differ from beforeEach?**
> Fixtures are lazy (only created if requested), composable (can depend on each other), and provide dependency injection. `beforeEach` runs the same setup for every test regardless.

**Q: Why do you use `{ auto: true }` on the environment annotation fixture?**
> So every test gets the annotation automatically without having to declare it. It's invisible to test authors but ensures environment metadata appears in every report entry.

**Q: How would you add API testing to this framework?**
> Use Playwright's `request` fixture alongside page fixtures. Create API helper classes similar to page objects, inject them via fixtures.

---

## Summary — Elevator Pitch

> "This is a production-ready Playwright framework in JavaScript following the Page Object Model pattern. It uses fixture-based dependency injection for page objects and test data, a three-layer configuration system with dotenv, multi-browser support across Chromium/Firefox/WebKit, and CI/CD via GitHub Actions with environment parameterization (QA/Accp). Failed tests capture screenshots, video, and traces automatically, all bundled into an HTML report uploaded as a CI artifact."
