// Cart page tests for www.saucedemo.com.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Cart', () => {
    test.beforeEach(async ({ loginPage, validUser }) => {
        await loginPage.login(validUser.username, validUser.password);
    });

    test('should show empty cart', async ({ inventoryPage, cartPage }) => {
        await inventoryPage.goToCart();
        const count = await cartPage.getCartItemCount();
        expect(count).toBe(0);
    });

    test('should show added item in cart', async ({ inventoryPage, cartPage }) => {
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.goToCart();
        const count = await cartPage.getCartItemCount();
        expect(count).toBe(1);
        const name = await cartPage.getItemNameByIndex(0);
        expect(name).toBe('Sauce Labs Backpack');
    });

    test('should remove item from cart', async ({ inventoryPage, cartPage }) => {
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.goToCart();
        await cartPage.removeItemByIndex(0);
        const count = await cartPage.getCartItemCount();
        expect(count).toBe(0);
    });

    test('should continue shopping from cart', async ({ inventoryPage, cartPage, page }) => {
        await inventoryPage.goToCart();
        await cartPage.continueShopping();
        await expect(page).toHaveURL(/inventory\.html/);
    });

    test('should proceed to checkout', async ({ inventoryPage, cartPage, page }) => {
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.goToCart();
        await cartPage.clickCheckout();
        await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
});
