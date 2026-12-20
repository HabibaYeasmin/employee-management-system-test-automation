import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5000/api';


test('Verify backend health API', async ({ request }) => {

    const response = await request.get(`${BASE_URL}/health`);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.message).toBe('Backend server is running');

});


test('Verify valid login API', async ({ request }) => {

    const response = await request.post(`${BASE_URL}/login`, {
        data: {
            email: process.env.TEST_EMAIL,
            password: process.env.TEST_PASSWORD
        }
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.message).toBe('Login successful');

    expect(typeof body.token).toBe('string');

    expect(body.token.length).toBeGreaterThan(0);

});


test('Verify invalid login API', async ({ request }) => {

    const response = await request.post(`${BASE_URL}/login`, {
        data: {
            email: process.env.TEST_EMAIL,
            password: 'WrongPassword123'
        }
    });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.message).toBe('Invalid email or password');

    expect(body.token).toBeUndefined();

});


test('Verify API access without token', async ({ request }) => {

    const response = await request.get(`${BASE_URL}/employees`);

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.message).toBe('Access token is required');

});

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


test('Verify API access with valid token', async ({ request }) => {

    const token = await getToken(request);

    const response = await request.get(`${BASE_URL}/employees`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBe(true);

});


test('Verify employee CRUD API workflow', async ({ request }) => {

    const token = await getToken(request);

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const employee = {
        name: 'Sarah Ahmed',
        email: `api-${Date.now()}@example.com`,
        department: 'QA',
        salary: 80000
    };

    // CREATE
    const createResponse = await request.post(`${BASE_URL}/employees`, {
        headers: headers,
        data: employee
    });

    expect(createResponse.status()).toBe(201);

    const created = await createResponse.json();

    expect(created.name).toBe(employee.name);
    expect(created.email).toBe(employee.email);
    expect(created.department).toBe(employee.department);
    expect(created.salary).toBe(employee.salary);

    const id = created.id;

    // UPDATE
    const updateResponse = await request.put(`${BASE_URL}/employees/${id}`, {
        headers: headers,
        data: {
            ...employee,
            department: 'SDET',
            salary: 95000
        }
    });

    expect(updateResponse.status()).toBe(200);

    // READ
    const getResponse = await request.get(`${BASE_URL}/employees`, {
        headers: headers
    });

    expect(getResponse.status()).toBe(200);

    const employees = await getResponse.json();

    const updated = employees.find(emp => emp.id === id);

    expect(updated).toBeDefined();
    expect(updated.department).toBe('SDET');
    expect(Number(updated.salary)).toBe(95000);

    // DELETE
    const deleteResponse = await request.delete(`${BASE_URL}/employees/${id}`, {
        headers: headers
    });

    expect(deleteResponse.status()).toBe(200);

    // VERIFY DELETION
    const finalResponse = await request.get(`${BASE_URL}/employees`, {
        headers: headers
    });

    expect(finalResponse.status()).toBe(200);

    const finalEmployees = await finalResponse.json();

    expect(finalEmployees.some(emp => emp.id === id)).toBe(false);

});