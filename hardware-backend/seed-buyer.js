const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

const run = async () => {
    try {
        // Upsert the buyer user
        const upsert = await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ('Test Buyer', 'buyer@test.com', 'password123', 'buyer')
             ON CONFLICT (email) DO UPDATE SET password = 'password123', role = 'buyer'
             RETURNING id, email, password, role`
        );
        console.log('Upserted buyer:', JSON.stringify(upsert.rows, null, 2));

        // Also ensure retailer exists
        const upsert2 = await pool.query(
            `INSERT INTO users (name, email, password, role)
             VALUES ('Retailer One', 'retailer1@test.com', 'password123', 'retailer')
             ON CONFLICT (email) DO UPDATE SET password = 'password123', role = 'retailer'
             RETURNING id, email, password, role`
        );
        console.log('Upserted retailer:', JSON.stringify(upsert2.rows, null, 2));

        // Show all users
        const all = await pool.query('SELECT id, email, password, role FROM users ORDER BY id');
        console.log('All users:');
        console.table(all.rows);

        // Test the exact query from auth.js
        const loginTest = await pool.query(
            'SELECT id, email, name, role FROM users WHERE email = $1 AND password = $2 AND role = $3',
            ['buyer@test.com', 'password123', 'buyer']
        );
        console.log('\n--- Auth query result for buyer@test.com ---');
        console.log('Rows found:', loginTest.rows.length);
        console.log(JSON.stringify(loginTest.rows, null, 2));

        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
};

run();
