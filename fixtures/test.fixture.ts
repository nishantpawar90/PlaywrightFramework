import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/home.page';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import users from '../test-data/users.json';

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

const environment = process.env.TEST_ENVIRONMENT || 'QA';

const test = base.extend<TestFixtures>({
    // Auto-fixture: annotates every test with the environment
    _envAnnotation: [async ({ }, use, testInfo) => {
        testInfo.annotations.push({ type: 'Environment', description: environment });
        await use(undefined);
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
    },
});

export { test };
export const expect = test.expect;
