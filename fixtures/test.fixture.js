// Custom test fixture extending Playwright test with reusable page objects and test data.
const base = require('@playwright/test');
const LoginPage = require('../pages/login.page');
const InventoryPage = require('../pages/home.page');
const ProductPage = require('../pages/product.page');
const CartPage = require('../pages/cart.page');
const CheckoutPage = require('../pages/checkout.page');
const users = require('../test-data/users.json');

const environment = process.env.TEST_ENVIRONMENT || 'QA';

const test = base.test.extend({
  // Auto-fixture: annotates every test with the environment
  _envAnnotation: [async ({ }, use, testInfo) => {
    testInfo.annotations.push({ type: 'Environment', description: environment });
    await use();
  }, { auto: true }],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  validUser: async ({ }, use) => {
    await use(users.validUser);
  },

  invalidUser: async ({ }, use) => {
    await use(users.invalidUser);
  }
});

module.exports = {
  test,
  expect: test.expect
};
