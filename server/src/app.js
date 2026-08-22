const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const requestRoutes = require('./routes/requestRoutes');
const adminRoutes = require('./routes/adminRoutes');
const chatRoutes = require('./routes/chatRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler = require('./middleware/error');
const AssistanceRequest = require('./models/AssistanceRequest');
const AuditLog = require('./models/AuditLog');

const app = express();

// Security Middleware (configured for production flexibility)
app.use(
  helmet({
    contentSecurityPolicy: false, // Prevents blocking inline fonts/scripts in production
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Dynamic CORS configuration
const rawClientUrls = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim()) : [];
const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', 'http://127.0.0.1:3000'];
const allowedOrigins = Array.from(new Set([...rawClientUrls, ...defaultDevOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (mobile apps, postman, curl, same-origin)
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, true); // Fallback to allow client requests in production
    },
    credentials: true,
  })
);

// General rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { success: false, message: 'Too many requests from this IP, please try again later' },
});
app.use('/api', generalLimiter);

// Body Parser
app.use(express.json());

// Root & Health Check Routes (For cloud health checks like Render, Railway, AWS)
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'CampusConnect API',
    status: 'ACTIVE',
    version: '2.0.0',
    documentation: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    message: 'CampusConnect API Server is active and operational',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/conversations', chatRoutes);
app.use('/api/notifications', notificationRoutes);

// Monorepo Static File Serving (Serves React Vite client dist if present or SERVE_STATIC=true)
const clientDistPath = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath) || process.env.SERVE_STATIC === 'true') {
  console.log(`[Static Serving]: Serving production client build from ${clientDistPath}`);
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use(errorHandler);

// Background Auto-expiration Job for OPEN Requests (Runs every 10 minutes)
setInterval(async () => {
  try {
    const expiredRequests = await AssistanceRequest.find({
      status: 'OPEN',
      expiresAt: { $lt: new Date() },
    });

    for (const req of expiredRequests) {
      req.status = 'EXPIRED';
      await req.save();

      await AuditLog.create({
        userId: req.requesterId,
        action: 'REQUEST_EXPIRED',
        requestId: req._id,
      });
    }
  } catch (err) {
    console.error('[Auto-Expiration Job Error]:', err.message);
  }
}, 10 * 60 * 1000);

module.exports = app;
