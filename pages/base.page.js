// Base page object with shared helpers used by all page classes.
class BasePage {
    constructor(page) {
        this.page = page;
    }

    async navigate(path = '/') {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    }

    async getTitle() {
        return this.page.title();
    }

    async waitForURL(urlPattern) {
        await this.page.waitForURL(urlPattern);
    }
}

module.exports = BasePage;
