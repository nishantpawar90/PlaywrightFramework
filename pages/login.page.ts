import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.usernameInput = page.locator('#user-name');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.locator('#login-button');
        this.errorMessage = page.locator('[data-test="error"]');
    }

    async goToLogin(): Promise<void> {
        await this.navigate('/');
    }

    async enterUsername(username: string): Promise<void> {
        await this.usernameInput.fill(username);
    }

    async enterPassword(password: string): Promise<void> {
        await this.passwordInput.fill(password);
    }

    async clickLogin(): Promise<void> {
        await this.loginButton.click();
    }

    async login(username: string, password: string): Promise<void> {
        await this.goToLogin();
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
        await this.page.waitForURL('**/inventory.html');
    }

    async getErrorMessage(): Promise<string | null> {
        return this.errorMessage.textContent();
    }

    async isErrorVisible(): Promise<boolean> {
        return this.errorMessage.isVisible();
    }
}
