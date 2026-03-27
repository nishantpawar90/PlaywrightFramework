import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
    readonly cartItems: Locator;
    readonly cartItemNames: Locator;
    readonly cartItemPrices: Locator;
    readonly checkoutButton: Locator;
    readonly continueShoppingButton: Locator;
    readonly removeButtons: Locator;

    constructor(page: Page) {
        super(page);
        this.cartItems = page.locator('.cart_item');
        this.cartItemNames = page.locator('.inventory_item_name');
        this.cartItemPrices = page.locator('.inventory_item_price');
        this.checkoutButton = page.locator('#checkout');
        this.continueShoppingButton = page.locator('#continue-shopping');
        this.removeButtons = page.locator('button:has-text("Remove")');
    }

    async goToCart(): Promise<void> {
        await this.navigate('/cart.html');
    }

    async getCartItemCount(): Promise<number> {
        return this.cartItems.count();
    }

    async getItemNameByIndex(index: number): Promise<string | null> {
        return this.cartItemNames.nth(index).textContent();
    }

    async getItemPriceByIndex(index: number): Promise<string | null> {
        return this.cartItemPrices.nth(index).textContent();
    }

    async removeItemByIndex(index: number): Promise<void> {
        await this.removeButtons.nth(index).click();
    }

    async clickCheckout(): Promise<void> {
        await this.checkoutButton.click();
    }

    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
    }
}
