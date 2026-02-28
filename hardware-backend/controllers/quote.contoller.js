const { query } = require('../db');

// Simple test function
const testQuote = async (req, res) => {
  try {
    const result = await query('SELECT * FROM products LIMIT 3');
    res.json({
      message: 'Database connection successful!',
      products: result.rows,
    });
  } catch (err) {
    console.error("FULL ERROR:", err);
    res.status(500).json({ error: err.message || "UDatabase connection unsuccesful" });
  }
};

module.exports = {
  testQuote,
};


