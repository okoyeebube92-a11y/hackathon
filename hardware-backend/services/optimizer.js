const { query } = require('../db');

const optimizeQuote = async (items) => {
  let optimizedTotal = 0;
  let breakdown = [];
  let baselineTotal = 0;

  for (const item of items) {
    const { product_id, quantity } = item;

    // Get product name
    const productResult = await query(
      'SELECT name FROM products WHERE id = $1',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      throw new Error(`Product with id ${product_id} not found`);
    }

    const productName = productResult.rows[0].name;

    // Get all retailer prices for this product
    const priceResult = await query(
      `SELECT u.name as supplier_name, u.id as supplier_id, rp.price
       FROM retailer_products rp
       JOIN users u ON u.id = rp.retailer_id
       WHERE rp.product_id = $1`,
      [product_id]
    );

    if (priceResult.rows.length === 0) {
      throw new Error(`No pricing found for product ${productName}`);
    }

    // Find cheapest and most expensive
    let cheapest = priceResult.rows[0];
    let mostExpensive = priceResult.rows[0];

    for (const row of priceResult.rows) {
      if (parseFloat(row.price) < parseFloat(cheapest.price)) {
        cheapest = row;
      }
      if (parseFloat(row.price) > parseFloat(mostExpensive.price)) {
        mostExpensive = row;
      }
    }

    const subtotal = parseFloat(cheapest.price) * quantity;
    const baselineSubtotal = parseFloat(mostExpensive.price) * quantity;

    optimizedTotal += subtotal;
    baselineTotal += baselineSubtotal;

    breakdown.push({
      product: productName,
      supplier: cheapest.supplier_name,
      supplier_id: cheapest.supplier_id,
      unit_price: parseFloat(cheapest.price),
      quantity,
      subtotal,
    });
  }

  const savings = baselineTotal - optimizedTotal;

  return {
    optimized_total: optimizedTotal,
    savings,
    breakdown,
  };
};

module.exports = {
  optimizeQuote,
};
