import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { LoginPage } from '../pages/LoginPage.js';

for (const length of [99, 100, 101]) {

    test(`Verify employee name with ${length} characters`, async ({ page }) => {

        const loginPage = new LoginPage(page);

        await loginPage.open();

        await loginPage.login(
            process.env.TEST_EMAIL,
            process.env.TEST_PASSWORD
        );

        await expect(page.getByRole('heading', {
            name: 'Employee Dashboard'
        })).toBeVisible();

        const name = 'A'.repeat(length);
        const email = `boundary-${randomUUID()}@example.com`;

        await page.getByLabel('Full Name').fill(name);
        await page.getByLabel('Email Address').fill(email);
        await page.getByLabel('Department').fill('QA');
        await page.getByLabel('Salary').fill('80000');

        await page.getByRole('button', {
            name: 'Add Employee'
        }).click();

        const row = page.getByRole('row').filter({
            hasText: email
        });

        if (length <= 100) {

            await expect(row).toBeVisible();
            await expect(row).toContainText(name);

            // Cleanup
            page.once('dialog', async dialog => {
                await dialog.accept();
            });

            await row.getByRole('button', {
                name: 'Delete'
            }).click();

            await expect(row).toHaveCount(0);

        } else {

            await expect(page.getByRole('alert')).toBeVisible();
            await expect(row).toHaveCount(0);

        }

    });

}