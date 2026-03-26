// Page object for saucedemo.com product detail page.
const BasePage = require('./base.page');

class ProductPage extends BasePage {
    constructor(page) {
        super(page);
        this.productName = page.locator('.inventory_details_name');
        this.productDescription = page.locator('.inventory_details_desc');
        this.productPrice = page.locator('.inventory_details_price');
        this.addToCartButton = page.locator('button:has-text("Add to cart")');
        this.removeButton = page.locator('button:has-text("Remove")');
        this.backButton = page.locator('#back-to-products');
    }

    async getProductNameText() {
        return this.productName.textContent();
    }

    async getProductPriceText() {
        return this.productPrice.textContent();
    }

    async getProductDescriptionText() {
        return this.productDescription.textContent();
    }

    async addToCart() {
        await this.addToCartButton.click();
    }

    async removeFromCart() {
        await this.removeButton.click();
    }

    async goBackToProducts() {
        await this.backButton.click();
    }
}

module.exports = ProductPage;
