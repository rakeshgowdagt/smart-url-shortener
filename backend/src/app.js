const express = require('express');
const cors = require('cors');
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api', urlRoutes);

// Health Check / Root route
app.get('/', (req, res) => {
  res.json({ message: 'Smart URL Shortener API is running' });
});

// Health Check route
app.get('/health', async (req, res) => {
  const { testConnection } = require('./config/db');
  try {
    const isDbHealthy = await testConnection();
    if (isDbHealthy) {
      res.status(200).json({ status: 'ok', message: 'API and Database are healthy' });
    } else {
      res.status(503).json({ status: 'error', message: 'Database connection failed' });
    }
  } catch (error) {
    res.status(503).json({ status: 'error', message: 'Service unavailable' });
  }
});

// Redirect route - must be registered last
app.use('/', redirectRoutes);

module.exports = app;
