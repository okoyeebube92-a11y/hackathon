const express = require('express');
const router = express.Router();
const { query } = require('../db');

// Basic login route (Bypassing secure passwords for demo purposes as requested, mapping to Supabase structure)
router.post('/login', async (req, res) => {
    const { email, password, role } = req.body;
    try {
        const result = await query(
            'SELECT id, email, name, role FROM users WHERE email = $1 AND password = $2 AND role = $3',
            [email, password, role]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials or user not found' });
        }

        res.json({ message: 'Login successful', user: result.rows[0] });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
