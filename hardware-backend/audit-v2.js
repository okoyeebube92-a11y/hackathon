const { query, connectDB } = require('./db');
require('dotenv').config();

const audit = async () => {
    try {
        await connectDB();

        const users = await query("SELECT id, name, email, role FROM users");
        console.log('--- USERS ---');
        console.table(users.rows);

        const products = await query("SELECT id, name FROM products");
        console.log('--- PRODUCTS ---');
        console.table(products.rows);

        const pricing = await query(`
            SELECT p.name as product, u.name as retailer, rp.price 
            FROM retailer_products rp
            JOIN products p ON p.id = rp.product_id
            JOIN users u ON u.id = rp.retailer_id
        `);
        console.log('--- PRICING ---');
        console.table(pricing.rows);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

audit();
