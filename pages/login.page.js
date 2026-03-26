// Page object for saucedemo.com login page.
const BasePage = require('./base.page');

class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.usernameInput = page.locator('#user-name');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.locator('#login-button');
        this.errorMessage = page.locator('[data-test="error"]');
    }

    async goToLogin() {
        await this.navigate('/');
    }

    async enterUsername(username) {
        await this.usernameInput.fill(username);
    }

    async enterPassword(password) {
        await this.passwordInput.fill(password);
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async login(username, password) {
        await this.goToLogin();
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
        await this.page.waitForURL('**/inventory.html');
    }

    async getErrorMessage() {
        return this.errorMessage.textContent();
    }

    async isErrorVisible() {
        return this.errorMessage.isVisible();
    }
}

module.exports = LoginPage;
