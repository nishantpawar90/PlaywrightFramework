// Page object for saucedemo.com checkout flow.
const BasePage = require('./base.page');

class CheckoutPage extends BasePage {
    constructor(page) {
        super(page);
        // Step one - your information
        this.firstNameInput = page.locator('#first-name');
        this.lastNameInput = page.locator('#last-name');
        this.postalCodeInput = page.locator('#postal-code');
        this.continueButton = page.locator('#continue');
        this.cancelButton = page.locator('#cancel');
        this.errorMessage = page.locator('[data-test="error"]');

        // Step two - overview
        this.summaryItems = page.locator('.cart_item');
        this.subtotalLabel = page.locator('.summary_subtotal_label');
        this.taxLabel = page.locator('.summary_tax_label');
        this.totalLabel = page.locator('.summary_total_label');
        this.finishButton = page.locator('#finish');

        // Complete
        this.completeHeader = page.locator('.complete-header');
        this.backHomeButton = page.locator('#back-to-products');
    }

    async fillInformation(firstName, lastName, postalCode) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.postalCodeInput.fill(postalCode);
    }

    async clickContinue() {
        await this.continueButton.click();
    }

    async clickFinish() {
        await this.finishButton.click();
    }

    async clickCancel() {
        await this.cancelButton.click();
    }

    async getCompleteHeaderText() {
        return this.completeHeader.textContent();
    }

    async getTotalText() {
        return this.totalLabel.textContent();
    }

    async getErrorMessage() {
        return this.errorMessage.textContent();
    }

    async goBackHome() {
        await this.backHomeButton.click();
    }
}

module.exports = CheckoutPage;
