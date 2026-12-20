import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { LoginPage } from '../pages/LoginPage.js';

async function login(page) {

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.login(
        process.env.TEST_EMAIL,
        process.env.TEST_PASSWORD
    );

    await expect(page.getByRole('heading', {
        name: 'Employee Dashboard'
    })).toBeVisible();
}

async function addEmployee(page, email) {

    await page.getByLabel('Full Name').fill('Sarah Ahmed');

    await page.getByLabel('Email Address').fill(email);

    await page.getByLabel('Department').fill('QA');

    await page.getByLabel('Salary').fill('80000');

    await page.getByRole('button', {
        name: 'Add Employee'
    }).click();

    const row = page.getByRole('row').filter({
        hasText: email
    });

    await expect(row).toBeVisible();

    return row;
}

test('Verify employee can be added', async ({ page }) => {

    await login(page);

    const email = `sarah-${randomUUID()}@example.com`;

    const row = await addEmployee(page, email);

    await expect(row).toContainText('Sarah Ahmed');

    await expect(row).toContainText('QA');

    await expect(row).toContainText('80000');
});

test('Verify employee can be updated', async ({ page }) => {

    await login(page);

    const email = `sarah-${randomUUID()}@example.com`;

    const row = await addEmployee(page, email);

    await row.getByRole('button', {
        name: 'Edit'
    }).click();

    await page.getByLabel('Department').fill('SDET');

    await page.getByLabel('Salary').fill('95000');

    await page.getByRole('button', {
        name: 'Update Employee'
    }).click();

    await expect(row).toContainText('SDET');

    await expect(row).toContainText('95000');
});

test('Verify employee can be deleted', async ({ page }) => {

    await login(page);

    const email = `sarah-${randomUUID()}@example.com`;

    const row = await addEmployee(page, email);

    page.once('dialog', async dialog => {
        await dialog.accept();
    });

    await row.getByRole('button', {
        name: 'Delete'
    }).click();

    await expect(row).toHaveCount(0);
});