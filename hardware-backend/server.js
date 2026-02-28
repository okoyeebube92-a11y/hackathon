const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectDB } = require('./db');
const quoteRoutes = require('./routes/quote.routes');
const authRoutes = require('./routes/auth');
const buyerRoutes = require('./routes/buyer');
const retailerRoutes = require('./routes/retailer');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quote', quoteRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/retailer', retailerRoutes);

app.get('/test', (req, res) => {
  res.json({ message: 'Server is working' });
});

app.get('/', (req, res) => {
  res.send('Hardware Backend is running!');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

const PORT = process.env.PORT || 5000;

// Connect DB first, then start server
const startServer = async () => {
  await connectDB();
  

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();