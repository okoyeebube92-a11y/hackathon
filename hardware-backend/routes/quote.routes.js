const express = require('express');
const router = express.Router();
const { generateQuote } = require('../controllers/quote.controller');

// POST /api/quote - expects { items: [...] }
router.post('/', generateQuote);

// GET /api/quote/test - returns a sample optimized quote for quick JSON viewing
router.get('/test', async (req, res) => {
    const { optimizeQuote } = require('../services/optimizer');
    try {
        const result = await optimizeQuote([
            { product_id: 1, quantity: 50 },
            { product_id: 2, quantity: 100 }
        ]);
        res.json(result);
    } catch (err) {
        console.error('Error in /api/quote/test:', err);
        res.status(500).json({ error: err.message, stack: err.stack });
    }
});

module.exports = router;
