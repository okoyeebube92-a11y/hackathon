// const { Pool } = require('pg');
// require('dotenv').config();

// // Connect to Supabase Postgres
// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   ssl: {
//     rejectUnauthorized: false, // Required for Supabase
//   },
// });

// pool.on('connect', () => {
//   console.log('Connected to Supabase database');
// });

// // Simple query helper
// const query = (text, params) => pool.query(text, params);

// module.exports = {
//   query,
// };

















const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// 🔹 Function to test DB connection
const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Supabase database');
    client.release(); // release immediately
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1); // stop server if DB fails
  }
};

const query = (text, params) => pool.query(text, params);

module.exports = {
  query,
  connectDB,
};