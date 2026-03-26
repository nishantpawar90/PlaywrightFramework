// Inventory page tests for www.saucedemo.com.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Inventory', () => {
    test.beforeEach(async ({ loginPage, validUser }) => {
        await loginPage.login(validUser.username, validUser.password);
    });

    test('should display Products title', async ({ inventoryPage }) => {
        const title = await inventoryPage.getPageTitleText();
        expect(title).toBe('Products');
    });

    test('should list 6 inventory items', async ({ inventoryPage }) => {
        const count = await inventoryPage.getItemCount();
        expect(count).toBe(6);
    });

    test('should add item to cart and show badge', async ({ inventoryPage }) => {
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        const badge = await inventoryPage.getCartBadgeCount();
        expect(badge).toBe('1');
    });

    test('should remove item from cart', async ({ inventoryPage }) => {
        await inventoryPage.addItemToCartByName('Sauce Labs Backpack');
        await inventoryPage.removeItemByName('Sauce Labs Backpack');
        const visible = await inventoryPage.isCartBadgeVisible();
        expect(visible).toBeFalsy();
    });

    test('should navigate to product detail page', async ({ inventoryPage, page }) => {
        await inventoryPage.clickItemByName('Sauce Labs Backpack');
        await expect(page).toHaveURL(/inventory-item\.html/);
    });

    test('should sort products by price low to high', async ({ inventoryPage }) => {
        await inventoryPage.sortBy('lohi');
        const firstPrice = await inventoryPage.inventoryItemPrices.first().textContent();
        expect(firstPrice).toBe('$7.99');
    });

    test('should sort products by price high to low', async ({ inventoryPage }) => {
        await inventoryPage.sortBy('hilo');
        const firstPrice = await inventoryPage.inventoryItemPrices.first().textContent();
        expect(firstPrice).toBe('$49.99');
    });

    test('should logout successfully', async ({ inventoryPage, page }) => {
        await inventoryPage.logout();
        await expect(page).toHaveURL(/.*saucedemo\.com\/$/);
    });
});
