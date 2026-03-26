// Page object for saucedemo.com inventory (home) page.
const BasePage = require('./base.page');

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

    async goToInventory() {
        await this.navigate('/inventory.html');
    }

    async getPageTitleText() {
        return this.pageTitle.textContent();
    }

    async getItemCount() {
        return this.inventoryItems.count();
    }

    async addItemToCartByName(name) {
        const item = this.page.locator('.inventory_item').filter({ hasText: name });
        await item.locator('button:has-text("Add to cart")').click();
    }

    async removeItemByName(name) {
        const item = this.page.locator('.inventory_item').filter({ hasText: name });
        await item.locator('button:has-text("Remove")').click();
    }

    async clickItemByName(name) {
        await this.page.locator('.inventory_item_name').filter({ hasText: name }).click();
    }

    async goToCart() {
        await this.cartLink.click();
    }

    async getCartBadgeCount() {
        return this.cartBadge.textContent();
    }

    async isCartBadgeVisible() {
        return this.cartBadge.isVisible();
    }

    async sortBy(value) {
        await this.sortDropdown.selectOption(value);
    }

    async logout() {
        await this.burgerMenu.click();
        await this.logoutLink.click();
    }
}

module.exports = InventoryPage;
