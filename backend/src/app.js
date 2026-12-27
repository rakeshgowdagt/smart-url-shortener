const express = require('express');
const cors = require('cors');
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const promClient = require('@prometheus-io/client');
const { register, httpRequestsTotal, httpRequestDurationSeconds, urlRedirectsTotal } = require('./metrics');

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Collect default Node.js process metrics
promClient.collectDefaultMetrics({ register });

// Normalize route path to avoid high-cardinality labels
const normalizeRoute = (req) => {
  if (req.route && req.route.path) {
    const basePath = req.baseUrl || '';
    return basePath + req.route.path;
  }
  let path = req.path || '/';
  path = path.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ':param');
  path = path.replace(/\/[a-zA-Z0-9]{6,}$/g, '/:shortCode');
  return path;
};

// Metrics middleware — skip /metrics endpoint
app.use((req, res, next) => {
  if (req.path === '/metrics') {
    return next();
  }

  const start = process.hrtime();
  res.on('finish', () => {
    const route = normalizeRoute(req);
    const duration = process.hrtime(start);
    const durationSeconds = duration[0] + duration[1] / 1e9;
    const labels = {
      method: req.method,
      route: route,
      status_code: res.statusCode,
    };
    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, durationSeconds);
  });

  next();
});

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

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// Redirect route - must be registered last
app.use('/', redirectRoutes);

module.exports = app;
module.exports.register = register;
module.exports.urlRedirectsTotal = urlRedirectsTotal;
