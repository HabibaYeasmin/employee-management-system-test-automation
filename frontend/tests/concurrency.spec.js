import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const BASE_URL = 'http://localhost:5000/api';

async function getToken(request) {

    const response = await request.post(`${BASE_URL}/login`, {
        data: {
            email: process.env.TEST_EMAIL,
            password: process.env.TEST_PASSWORD
        }
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    return body.token;
}

test('Verify concurrent duplicate employee creation', async ({ request }) => {

    const token = await getToken(request);

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const employee = {
        name: 'Concurrency Test',
        email: `concurrent-${randomUUID()}@example.com`,
        department: 'QA',
        salary: 80000
    };

    const options = {
        headers: headers,
        data: employee
    };

    const [response1, response2] = await Promise.all([
        request.post(`${BASE_URL}/employees`, options),
        request.post(`${BASE_URL}/employees`, options)
    ]);

    const statuses = [
        response1.status(),
        response2.status()
    ];

    expect(statuses.sort((a, b) => a - b)).toEqual([201, 409]);

    const response = await request.get(`${BASE_URL}/employees`, {
        headers: headers
    });

    expect(response.status()).toBe(200);

    const employees = await response.json();

    const matchingEmployees = employees.filter(
        emp => emp.email === employee.email
    );

    expect(matchingEmployees.length).toBe(1);

    // Cleanup
    const deleteResponse = await request.delete(
        `${BASE_URL}/employees/${matchingEmployees[0].id}`,
        { headers: headers }
    );

    expect(deleteResponse.status()).toBe(200);

});