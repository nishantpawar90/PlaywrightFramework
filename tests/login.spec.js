// Login tests for www.saucedemo.com.
const { test, expect } = require('../fixtures/test.fixture');

test.describe('Login', () => {
    test('should login successfully with valid credentials', async ({ loginPage, validUser, page }) => {
        await loginPage.login(validUser.username, validUser.password);
        await expect(page).toHaveURL(/inventory\.html/);
    });

    test('should show error for locked out user', async ({ loginPage }) => {
        await loginPage.goToLogin();
        await loginPage.enterUsername('locked_out_user');
        await loginPage.enterPassword('secret_sauce');
        await loginPage.clickLogin();
        const error = await loginPage.getErrorMessage();
        expect(error).toContain('locked out');
    });

    test('should show error for invalid credentials', async ({ loginPage, invalidUser }) => {
        await loginPage.goToLogin();
        await loginPage.enterUsername(invalidUser.username);
        await loginPage.enterPassword(invalidUser.password);
        await loginPage.clickLogin();
        const visible = await loginPage.isErrorVisible();
        expect(visible).toBeTruthy();
    });

    test('should show error when username is empty', async ({ loginPage }) => {
        await loginPage.goToLogin();
        await loginPage.enterPassword('secret_sauce');
        await loginPage.clickLogin();
        const error = await loginPage.getErrorMessage();
        expect(error).toContain('Username is required');
    });

    test('should show error when password is empty', async ({ loginPage }) => {
        await loginPage.goToLogin();
        await loginPage.enterUsername('standard_user');
        await loginPage.clickLogin();
        const error = await loginPage.getErrorMessage();
        expect(error).toContain('Password is required');
    });
});
