const bcrypt = require('bcryptjs');
const db = require('./db');
require('dotenv').config();

async function createAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error('Admin credentials are missing');
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await db.query(
            `INSERT INTO users 
            (name, email, password_hash, role)
            VALUES (?, ?, ?, ?)`,
            ['Admin', email, passwordHash, 'admin']
        );

        console.log('Admin account created successfully');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

createAdmin();