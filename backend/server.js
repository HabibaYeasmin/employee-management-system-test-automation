const express = require('express');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        message: 'Backend server is running'
    });
});


app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        const isValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { algorithm: 'HS256', expiresIn: '1h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token: token
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error'
        });
    }
});


function authenticateToken(req, res, next) {

    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access token is required'
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
}

app.use('/api/employees', authenticateToken);
// GET: View all employees
app.get('/api/employees', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM employees'
        );

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});

// POST: Add employee
app.post('/api/employees', async (req, res) => {
    const { name, email, department, salary } = req.body;

    if (!name || !email || !department ||
        salary == null) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    try {
        const [result] = await db.execute(
            `INSERT INTO employees
            (name, email, department, salary)
            VALUES (?, ?, ?, ?)`,
            [name, email, department, salary]
        );

        res.status(201).json({
            id: result.insertId,
            name,
            email,
            department,
            salary
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        console.error(error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});

// PUT: Edit employee
app.put('/api/employees/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, department, salary } = req.body;

    if (!name || !email || !department ||
        salary == null) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    try {
        const [result] = await db.execute(
            `UPDATE employees
             SET name = ?, email = ?,
                 department = ?, salary = ?
             WHERE id = ?`,
            [name, email, department, salary, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            message: 'Employee updated successfully'
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        console.error(error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});

// DELETE: Remove employee
app.delete('/api/employees/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.execute(
            'DELETE FROM employees WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(
        `Server running on http://localhost:${PORT}`
    );
});