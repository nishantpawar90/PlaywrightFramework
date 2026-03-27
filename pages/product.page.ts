import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductPage extends BasePage {
    readonly productName: Locator;
    readonly productDescription: Locator;
    readonly productPrice: Locator;
    readonly addToCartButton: Locator;
    readonly removeButton: Locator;
    readonly backButton: Locator;

    constructor(page: Page) {
        super(page);
        this.productName = page.locator('.inventory_details_name');
        this.productDescription = page.locator('.inventory_details_desc');
        this.productPrice = page.locator('.inventory_details_price');
        this.addToCartButton = page.locator('button:has-text("Add to cart")');
        this.removeButton = page.locator('button:has-text("Remove")');
        this.backButton = page.locator('#back-to-products');
    }

    async getProductNameText(): Promise<string | null> {
        return this.productName.textContent();
    }

    async getProductPriceText(): Promise<string | null> {
        return this.productPrice.textContent();
    }

    async getProductDescriptionText(): Promise<string | null> {
        return this.productDescription.textContent();
    }

    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    async removeFromCart(): Promise<void> {
        await this.removeButton.click();
    }

    async goBackToProducts(): Promise<void> {
        await this.backButton.click();
    }
}
