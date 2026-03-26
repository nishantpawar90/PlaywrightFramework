// Checkout flow tests for www.saucedemo.com.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Checkout', () => {
    test.beforeEach(async ({ loginPage, validUser, inventoryPage, cartPage }) => {
        await loginPage.login(validUser.username, validUser.password);
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.goToCart();
        await cartPage.clickCheckout();
    });

    test('should show error when checkout info is empty', async ({ checkoutPage }) => {
        await checkoutPage.clickContinue();
        const error = await checkoutPage.getErrorMessage();
        expect(error).toContain('First Name is required');
    });

    test('should proceed to step two with valid info', async ({ checkoutPage, page }) => {
        await checkoutPage.fillInformation('John', 'Doe', '12345');
        await checkoutPage.clickContinue();
        await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('should display order summary on step two', async ({ checkoutPage }) => {
        await checkoutPage.fillInformation('John', 'Doe', '12345');
        await checkoutPage.clickContinue();
        const total = await checkoutPage.getTotalText();
        expect(total).toContain('Total:');
    });

    test('should complete checkout successfully', async ({ checkoutPage }) => {
        await checkoutPage.fillInformation('John', 'Doe', '12345');
        await checkoutPage.clickContinue();
        await checkoutPage.clickFinish();
        const header = await checkoutPage.getCompleteHeaderText();
        expect(header).toContain('Thank you for your order');
    });

    test('should cancel checkout and return to cart', async ({ checkoutPage, page }) => {
        await checkoutPage.clickCancel();
        await expect(page).toHaveURL(/cart\.html/);
    });
});
