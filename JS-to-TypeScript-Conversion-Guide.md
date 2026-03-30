# JavaScript to TypeScript Conversion Guide
## Playwright POM Framework — Complete Migration Reference

---

## 1. Overview

This document details every change made while converting the Playwright Page Object Model framework from **JavaScript (CommonJS)** to **TypeScript (ES Modules with type safety)**. The migration touched **18 files** across 6 directories.

---

## 2. File Rename Summary

| JavaScript File | TypeScript File |
|---|---|
| `playwright.config.js` | `playwright.config.ts` |
| `config/env.js` | `config/env.ts` |
| `pages/base.page.js` | `pages/base.page.ts` |
| `pages/login.page.js` | `pages/login.page.ts` |
| `pages/home.page.js` | `pages/home.page.ts` |
| `pages/product.page.js` | `pages/product.page.ts` |
| `pages/cart.page.js` | `pages/cart.page.ts` |
| `pages/checkout.page.js` | `pages/checkout.page.ts` |
| `fixtures/test.fixture.js` | `fixtures/test.fixture.ts` |
| `utils/random-data.js` | `utils/random-data.ts` |
| `tests/login.spec.js` | `tests/login.spec.ts` |
| `tests/inventory.spec.js` | `tests/inventory.spec.ts` |
| `tests/product.spec.js` | `tests/product.spec.ts` |
| `tests/cart.spec.js` | `tests/cart.spec.ts` |
| `tests/checkout.spec.js` | `tests/checkout.spec.ts` |
| `tests/e2e-purchase.spec.js` | `tests/e2e-purchase.spec.ts` |

New files added: `tsconfig.json`

---

## 3. Module System — require to import/export

### Before (JavaScript — CommonJS)

```javascript
const { test, expect } = require('@playwright/test');
const BasePage = require('./base.page');
const users = require('../test-data/users.json');

class LoginPage extends BasePage { ... }

module.exports = LoginPage;
```

### After (TypeScript — ES Modules)

```typescript
import { test as base } from '@playwright/test';
import { BasePage } from './base.page';
import users from '../test-data/users.json';

export class LoginPage extends BasePage { ... }
```

### Key Differences

- `require()` replaced with `import` statements
- `module.exports = ClassName` replaced with `export class ClassName`
- Named exports used: `export { test }` and `export const expect = test.expect`
- JSON imports use default import syntax: `import users from '../test-data/users.json'`
- `resolveJsonModule: true` added to tsconfig to enable JSON imports

---

## 4. Type Annotations on Parameters and Return Types

### Before (JavaScript)

```javascript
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

### After (TypeScript)

```typescript
import { Page } from '@playwright/test';

class BasePage {
    protected page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async navigate(path: string = '/'): Promise<void> {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    }

    async getTitle(): Promise<string> {
        return this.page.title();
    }

    async waitForURL(urlPattern: string | RegExp): Promise<void> {
        await this.page.waitForURL(urlPattern);
    }
}
```

### Key Differences

- Constructor parameters typed: `page: Page`
- Method parameters typed: `path: string`, `username: string`, `index: number`
- Return types explicitly declared: `Promise<void>`, `Promise<string>`, `Promise<number>`, `Promise<boolean>`, `Promise<string | null>`
- Union types used where appropriate: `string | RegExp`

---

## 5. Access Modifiers and readonly Properties

### Before (JavaScript)

```javascript
class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.usernameInput = page.locator('#user-name');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.locator('#login-button');
        this.errorMessage = page.locator('[data-test="error"]');
    }
}
```

### After (TypeScript)

```typescript
import { Locator, Page } from '@playwright/test';

class LoginPage extends BasePage {
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.usernameInput = page.locator('#user-name');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.locator('#login-button');
        this.errorMessage = page.locator('[data-test="error"]');
    }
}
```

### Key Differences

- All locators declared as class fields with `readonly` modifier — prevents accidental reassignment
- Each locator typed explicitly as `Locator` (imported from `@playwright/test`)
- `page` property in BasePage marked `protected` — accessible in subclasses but not outside
- TypeScript requires all class properties to be declared before assignment in constructor

---

## 6. Interface Definitions in Fixtures

### Before (JavaScript)

```javascript
const base = require('@playwright/test');

const test = base.test.extend({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    validUser: async ({ }, use) => {
        await use(users.validUser);
    },
});

module.exports = { test, expect: test.expect };
```

### After (TypeScript)

```typescript
import { test as base } from '@playwright/test';

interface UserCredentials {
    username: string;
    password: string;
}

interface TestFixtures {
    loginPage: LoginPage;
    inventoryPage: InventoryPage;
    productPage: ProductPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    validUser: UserCredentials;
    invalidUser: UserCredentials;
}

const test = base.extend<TestFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    validUser: async ({}, use) => {
        await use(users.validUser);
    },
});

export { test };
export const expect = test.expect;
```

### Key Differences

- `interface UserCredentials` defines the shape of user objects (`username`, `password` both typed as `string`)
- `interface TestFixtures` maps every fixture name to its exact type
- `base.extend<TestFixtures>({...})` — generic type parameter ensures each fixture's `use()` callback receives/returns the correct type
- Compile-time error if a test destructures a fixture that doesn't exist in the interface
- Auto-fixture `_envAnnotation` uses `await use(undefined)` instead of bare `await use()`

---

## 7. Playwright Config Changes

### Before (JavaScript)

```javascript
const { defineConfig, devices } = require('@playwright/test');
const env = require('./config/env');

module.exports = defineConfig({ ... });
```

### After (TypeScript)

```typescript
import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './config/env';

export default defineConfig({ ... });
```

### Key Differences

- `module.exports = defineConfig(...)` becomes `export default defineConfig(...)`
- Named import `{ baseURL }` instead of `env.baseURL`
- Playwright automatically detects `playwright.config.ts` over `.js`

---

## 8. Environment Config Changes

### Before (JavaScript)

```javascript
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

module.exports = {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
    defaultUsername: process.env.DEFAULT_USERNAME || 'standard_user',
    defaultPassword: process.env.DEFAULT_PASSWORD || 'secret_sauce'
};
```

### After (TypeScript)

```typescript
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const baseURL: string = process.env.BASE_URL || 'https://www.saucedemo.com';
export const defaultUsername: string = process.env.DEFAULT_USERNAME || 'standard_user';
export const defaultPassword: string = process.env.DEFAULT_PASSWORD || 'secret_sauce';
```

### Key Differences

- Individual named exports instead of a single object export
- Each variable explicitly typed as `string`
- Default imports for `path` and `dotenv` (enabled by `esModuleInterop: true`)

---

## 9. Utility Function Changes

### Before (JavaScript)

```javascript
function randomString(prefix = 'user') {
    const token = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${token}`;
}

module.exports = { randomString, randomEmail };
```

### After (TypeScript)

```typescript
export function randomString(prefix: string = 'user'): string {
    const token = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${token}`;
}

export function randomEmail(): string {
    return `${randomString('qa')}@example.test`;
}
```

### Key Differences

- Parameter type `prefix: string` and return type `: string` added
- `export` keyword directly on functions instead of `module.exports`

---

## 10. Test Spec Changes

### Before (JavaScript)

```javascript
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Login', () => {
    test('should login successfully', async ({ loginPage, validUser, page }) => {
        ...
    });
});
```

### After (TypeScript)

```typescript
import { test, expect } from '../fixtures/test.fixture';

test.describe('Login', () => {
    test('should login successfully', async ({ loginPage, validUser, page }) => {
        ...
    });
});
```

### Key Differences

- Only the import statement changed (`import` instead of `require`)
- Test body remains identical — TypeScript infers fixture types from the `TestFixtures` interface
- Non-null assertion `desc!.length` used in product spec where `textContent()` returns `string | null`

---

## 11. New Dependencies Added

| Package | Purpose |
|---|---|
| `typescript` | TypeScript compiler |
| `@types/node` | Type definitions for Node.js built-ins (`path`, `process`, etc.) |

- `@playwright/test` already ships with its own TypeScript types — no `@types/playwright` needed

---

## 12. tsconfig.json — New File

```json
{
    "compilerOptions": {
        "target": "ES2020",
        "module": "commonjs",
        "moduleResolution": "node",
        "esModuleInterop": true,
        "resolveJsonModule": true,
        "strict": true,
        "outDir": "./dist",
        "rootDir": ".",
        "sourceMap": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true
    },
    "include": [
        "config/**/*.ts", "pages/**/*.ts", "fixtures/**/*.ts",
        "tests/**/*.ts", "utils/**/*.ts", "playwright.config.ts"
    ],
    "exclude": ["node_modules", "dist", "reports"]
}
```

### Key Settings Explained

- `strict: true` — Enables all strict type checks (noImplicitAny, strictNullChecks, etc.)
- `esModuleInterop: true` — Allows `import path from 'path'` instead of `import * as path`
- `resolveJsonModule: true` — Enables `import users from '../test-data/users.json'`
- `module: commonjs` — Playwright uses ts-node internally, which runs CommonJS
- `skipLibCheck: true` — Skips type checking `.d.ts` files for faster compilation

---

## 13. Summary of TypeScript Benefits Gained

- **Compile-time safety**: Typos in locator names, wrong parameter types, missing properties caught before tests run
- **IntelliSense/autocomplete**: Full IDE support for page object methods, fixture names, and Playwright APIs
- **Refactoring confidence**: Renaming a method updates all references; removing a fixture shows errors in all test files
- **Self-documenting code**: Interfaces and type annotations serve as living documentation
- **Null safety**: `strictNullChecks` forces handling of `textContent()` returning `string | null`
- **readonly locators**: Prevents accidental reassignment of page element selectors
- **protected access**: `BasePage.page` accessible in child classes but hidden from test code
