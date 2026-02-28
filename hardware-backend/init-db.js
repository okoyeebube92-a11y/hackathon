const { query, connectDB } = require('./db');
require('dotenv').config();

const initDB = async () => {
    try {
        await connectDB();

        console.log('Creating tables...');

        // 1. Users Table
        await query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('buyer', 'retailer')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Products Table
        await query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                image_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Retailer Products Table (m-n relationship)
        await query(`
            CREATE TABLE IF NOT EXISTS retailer_products (
                id SERIAL PRIMARY KEY,
                retailer_id INTEGER REFERENCES users(id),
                product_id INTEGER REFERENCES products(id),
                price DECIMAL(10,2) NOT NULL,
                stock INTEGER DEFAULT 0,
                UNIQUE(retailer_id, product_id)
            );
        `);

        // 4. Purchases Table
        await query(`
            CREATE TABLE IF NOT EXISTS purchases (
                id SERIAL PRIMARY KEY,
                buyer_id INTEGER REFERENCES users(id),
                retailer_id INTEGER REFERENCES users(id),
                product_id INTEGER REFERENCES products(id),
                price_paid DECIMAL(10,2) NOT NULL,
                savings DECIMAL(10,2) DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('Seeding test users...');

        // Seed test users
        await query(`
            INSERT INTO users (name, email, password, role)
            VALUES 
            ('Test Buyer', 'buyer@test.com', 'password123', 'buyer'),
            ('Retailer One', 'retailer1@test.com', 'password123', 'retailer')
            ON CONFLICT (email) DO NOTHING;
        `);

        console.log('✅ Database initialized successfully.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Database initialization failed:', err);
        process.exit(1);
    }
};

initDB();
