const express = require('express');
const router = express.Router();
const { query } = require('../db');

// Get all products currently sold by a retailer
router.get('/products', async (req, res) => {
    const { retailer_id } = req.query;
    if (!retailer_id) return res.status(400).json({ error: 'Missing retailer_id' });

    try {
        const result = await query(
            `SELECT rp.id AS retailer_product_id, rp.price, rp.stock,
                    p.id AS product_id, p.name, p.category AS description
             FROM retailer_products rp
             JOIN products p ON rp.product_id = p.id
             WHERE rp.retailer_id = $1
             ORDER BY p.name ASC`,
            [retailer_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Retailer products error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add or update a product listing for a retailer
router.post('/products', async (req, res) => {
    const { retailer_id, product_name, description, price, stock } = req.body;
    if (!retailer_id || !product_name || price === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        // 1. Check if the global product exists (by name, case-insensitive)
        let productQuery = await query('SELECT id FROM products WHERE name ILIKE $1', [product_name]);
        let product_id;

        if (productQuery.rows.length === 0) {
            // Create a new global product entry (use category for the description field)
            const newProduct = await query(
                'INSERT INTO products (name, category) VALUES ($1, $2) RETURNING id',
                [product_name, description || '']
            );
            product_id = newProduct.rows[0].id;
        } else {
            product_id = productQuery.rows[0].id;
        }

        // 2. Upsert the retailer's price/stock for this product
        const result = await query(
            `INSERT INTO retailer_products (retailer_id, product_id, price, stock)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (retailer_id, product_id)
             DO UPDATE SET price = EXCLUDED.price, stock = EXCLUDED.stock
             RETURNING *`,
            [retailer_id, product_id, price, stock || 0]
        );

        res.json({ message: 'Product updated successfully', data: result.rows[0] });
    } catch (err) {
        console.error('Update/add product error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// View recent buyer purchases for a retailer
router.get('/activity', async (req, res) => {
    const { retailer_id } = req.query;
    if (!retailer_id) return res.status(400).json({ error: 'Missing retailer_id' });

    try {
        const result = await query(
            `SELECT pu.id, pu.created_at, pu.price_paid,
                    pr.name AS product_name,
                    u.name  AS buyer_name,
                    u.email AS buyer_email
             FROM purchases pu
             JOIN products pr ON pu.product_id = pr.id
             JOIN users u     ON pu.buyer_id = u.id
             WHERE pu.retailer_id = $1
             ORDER BY pu.created_at DESC`,
            [retailer_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Retailer activity error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
