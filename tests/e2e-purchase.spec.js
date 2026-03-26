// End-to-end test: Add Sauce Labs Backpack to cart and complete checkout.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('E2E - Purchase Backpack', () => {
    test('should add Sauce Labs Backpack to cart, checkout, and verify order confirmation', async ({ loginPage, validUser, inventoryPage, cartPage, checkoutPage }) => {
        await loginPage.login(validUser.username, validUser.password);
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.goToCart();
        await cartPage.clickCheckout();
        await checkoutPage.fillInformation('John', 'Doe', '12345');
        await checkoutPage.clickContinue();
        await checkoutPage.clickFinish();
        const header = await checkoutPage.getCompleteHeaderText();
        expect(header).toBe('Thank you for your order!');
    });
});
