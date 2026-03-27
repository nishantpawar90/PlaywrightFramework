import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
    readonly pageTitle: Locator;
    readonly inventoryItems: Locator;
    readonly inventoryItemNames: Locator;
    readonly inventoryItemPrices: Locator;
    readonly cartBadge: Locator;
    readonly cartLink: Locator;
    readonly burgerMenu: Locator;
    readonly logoutLink: Locator;
    readonly sortDropdown: Locator;

    constructor(page: Page) {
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

    async goToInventory(): Promise<void> {
        await this.navigate('/inventory.html');
    }

    async getPageTitleText(): Promise<string | null> {
        return this.pageTitle.textContent();
    }

    async getItemCount(): Promise<number> {
        return this.inventoryItems.count();
    }

    async addItemToCartByName(name: string): Promise<void> {
        const item = this.page.locator('.inventory_item').filter({ hasText: name });
        await item.locator('button:has-text("Add to cart")').click();
    }

    async removeItemByName(name: string): Promise<void> {
        const item = this.page.locator('.inventory_item').filter({ hasText: name });
        await item.locator('button:has-text("Remove")').click();
    }

    async clickItemByName(name: string): Promise<void> {
        await this.page.locator('.inventory_item_name').filter({ hasText: name }).click();
    }

    async goToCart(): Promise<void> {
        await this.cartLink.click();
    }

    async getCartBadgeCount(): Promise<string | null> {
        return this.cartBadge.textContent();
    }

    async isCartBadgeVisible(): Promise<boolean> {
        return this.cartBadge.isVisible();
    }

    async sortBy(value: string): Promise<void> {
        await this.sortDropdown.selectOption(value);
    }

    async logout(): Promise<void> {
        await this.burgerMenu.click();
        await this.logoutLink.click();
    }
}
