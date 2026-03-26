// Page object for saucedemo.com cart page.
const BasePage = require('./base.page');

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

    async goToCart() {
        await this.navigate('/cart.html');
    }

    async getCartItemCount() {
        return this.cartItems.count();
    }

    async getItemNameByIndex(index) {
        return this.cartItemNames.nth(index).textContent();
    }

    async getItemPriceByIndex(index) {
        return this.cartItemPrices.nth(index).textContent();
    }

    async removeItemByIndex(index) {
        await this.removeButtons.nth(index).click();
    }

    async clickCheckout() {
        await this.checkoutButton.click();
    }

    async continueShopping() {
        await this.continueShoppingButton.click();
    }
}

module.exports = CartPage;
