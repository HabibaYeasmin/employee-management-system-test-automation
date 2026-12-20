import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';


test('Verify login page elements', async ({ page }) => {

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await expect(loginPage.emailInput).toBeVisible();

    await expect(loginPage.passwordInput).toBeVisible();

    await expect(loginPage.loginButton).toBeVisible();

});


test('Verify successful login', async ({ page }) => {

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.login(
        process.env.TEST_EMAIL,
        process.env.TEST_PASSWORD
    );

    await expect(page.getByRole('heading', {
        name: 'Employee Dashboard'
    })).toBeVisible();

});


test('Verify login with invalid password', async ({ page }) => {

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.login(
        process.env.TEST_EMAIL,
        'WrongPassword123'
    );

    await expect(
        page.getByText('Invalid email or password')
    ).toBeVisible();

    await expect(page.getByRole('heading', {
        name: 'Employee Dashboard'
    })).not.toBeVisible();

});