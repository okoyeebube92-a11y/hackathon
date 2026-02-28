const express = require('express');
const router = express.Router();
const { query } = require('../db');

// Search for products and find the cheapest price per product
router.get('/search', async (req, res) => {
    const { q } = req.query;
    try {
        let searchFilter = q ? `%${q}%` : '%%';

        // Get the cheapest retailer per product (DISTINCT ON = one row per product, lowest price)
        const cheapestPricesQuery = `
          SELECT DISTINCT ON (rp.product_id)
            p.id          AS product_id,
            p.name        AS product_name,
            p.category    AS product_description,
            rp.id         AS retailer_product_id,
            rp.price      AS cheapest_price,
            rp.stock,
            rp.retailer_id,
            u.name        AS retailer_name
          FROM products p
          JOIN retailer_products rp ON p.id = rp.product_id
          JOIN users u ON rp.retailer_id = u.id
          WHERE p.name ILIKE $1
          ORDER BY rp.product_id, rp.price ASC
        `;

        // Get the highest price per product (to calculate potential savings)
        const maxPricesQuery = `
          SELECT
            rp.product_id,
            MAX(rp.price) AS highest_price
          FROM retailer_products rp
          JOIN products p ON rp.product_id = p.id
          WHERE p.name ILIKE $1
          GROUP BY rp.product_id
        `;

        const [cheapestResult, maxResult] = await Promise.all([
            query(cheapestPricesQuery, [searchFilter]),
            query(maxPricesQuery, [searchFilter])
        ]);

        const maxPriceMap = {};
        for (const r of maxResult.rows) {
            maxPriceMap[r.product_id] = r.highest_price;
        }

        const results = cheapestResult.rows.map(item => ({
            ...item,
            potential_savings: parseFloat(maxPriceMap[item.product_id] || 0) - parseFloat(item.cheapest_price)
        }));

        res.json(results);
    } catch (err) {
        console.error('Search error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Record a purchase
router.post('/purchase', async (req, res) => {
    const { buyer_id, retailer_id, product_id, price_paid, savings } = req.body;
    try {
        const result = await query(
            `INSERT INTO purchases (buyer_id, retailer_id, product_id, price_paid, savings)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [buyer_id, retailer_id, product_id, price_paid, savings || 0]
        );
        res.json({ message: 'Purchase recorded successfully', data: result.rows[0] });
    } catch (err) {
        console.error('Purchase error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// View savings over time for a buyer
router.get('/savings', async (req, res) => {
    const { buyer_id } = req.query;
    if (!buyer_id) return res.status(400).json({ error: 'Missing buyer_id' });

    try {
        const result = await query(
            `SELECT pu.id, pu.created_at, pu.price_paid, pu.savings,
                    pr.name AS product_name,
                    u.name  AS retailer_name
             FROM purchases pu
             JOIN products pr ON pu.product_id = pr.id
             JOIN users u     ON pu.retailer_id = u.id
             WHERE pu.buyer_id = $1
             ORDER BY pu.created_at ASC`,
            [buyer_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Savings error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;