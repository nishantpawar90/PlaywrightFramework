// Product detail page tests for www.saucedemo.com.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Product Detail', () => {
    test.beforeEach(async ({ loginPage, validUser, inventoryPage }) => {
        await loginPage.login(validUser.username, validUser.password);
        await inventoryPage.clickItemByName('Sauce Labs Backpack');
    });

    test('should display product name', async ({ productPage }) => {
        const name = await productPage.getProductNameText();
        expect(name).toBe('Sauce Labs Backpack');
    });

    test('should display product price', async ({ productPage }) => {
        const price = await productPage.getProductPriceText();
        expect(price).toBe('$29.99');
    });

    test('should display product description', async ({ productPage }) => {
        const desc = await productPage.getProductDescriptionText();
        expect(desc.length).toBeGreaterThan(0);
    });

    test('should add product to cart from detail page', async ({ productPage, page }) => {
        await productPage.addToCart();
        await expect(productPage.removeButton).toBeVisible();
    });

    test('should navigate back to products', async ({ productPage, page }) => {
        await productPage.goBackToProducts();
        await expect(page).toHaveURL(/inventory\.html$/);
    });
});
