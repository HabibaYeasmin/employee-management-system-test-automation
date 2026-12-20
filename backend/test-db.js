const db = require('./db');

async function testConnection() {
    try {
        const [rows] = await db.query('SELECT 1 AS result');
        console.log('Database connected successfully');
        console.log(rows);
    } catch (error) {
        console.error(error.message);
    } finally {
        await db.end();
    }
}

testConnection();