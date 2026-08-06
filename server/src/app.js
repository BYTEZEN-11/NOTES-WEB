'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');
const logger = require('./config/logger');

const app = express();

const TRUST_PROXY = process.env.TRUST_PROXY ?? 'loopback';
if (TRUST_PROXY === 'true') {
  app.set('trust proxy', true);
} else if (TRUST_PROXY === 'false') {
  app.set('trust proxy', false);
} else if (!isNaN(Number(TRUST_PROXY))) {
  app.set('trust proxy', Number(TRUST_PROXY));
} else {
  app.set('trust proxy', TRUST_PROXY);
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'script-src': ["'self'"],
        'img-src': ["'self'", 'data:'],
        'connect-src': ["'self'"],
        'frame-ancestors': ["'none'"],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      logger.warn(`CORS blocked origin: ${origin}`);
      return cb(null, false);
    },
    credentials: true,
  })
);

app.use(compression());

app.use((req, res, next) => {
  const incoming = req.headers['x-request-id'];
  req.id = (typeof incoming === 'string' && incoming.length <= 80)
    ? incoming
    : crypto.randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
});

morgan.token('id', (req) => req.id);
app.use(
  morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down.' },
});
app.use('/api', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many auth attempts. Try again later.' },
});
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);
app.use('/api/v1/auth/refresh', authLimiter);

app.get('/health/live', (req, res) =>
  res.status(200).json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() })
);

app.get('/health/ready', async (req, res) => {
  const checks = { mongo: false };
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      checks.mongo = true;
    }
  } catch (err) {
    logger.warn(`readiness check failed: ${err.message}`);
  }
  const ready = Object.values(checks).every(Boolean);
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not ready', checks });
});

app.get('/health', (req, res) => res.redirect(301, '/health/live'));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/notes', noteRoutes);

const featuresRegistry = require('./features');
for (const mod of featuresRegistry.modules()) {
  try {
    if (mod.flag && !mod.flag()) continue;
    if (typeof mod.init === 'function') mod.init({ app, setFlag: featuresRegistry.setFlag, isEnabled: featuresRegistry.isEnabled, logger });
    const router = typeof mod.router === 'function' ? mod.router() : null;
    if (router && mod.basePath) app.use(mod.basePath, router);
    else if (router && !mod.basePath) app.use(router);
  } catch (err) {
    logger.warn(`feature [${mod.name || '?'}] init/mount failed: ${err.message}`);
    featuresRegistry.setFlag(mod.name, false);
  }
}

const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(
    express.static(publicDir, {
      maxAge: '7d',
      immutable: true,
      index: 'index.html',
      setHeaders: (res, filePath) => {
        if (path.basename(filePath) === 'index.html') {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      },
    })
  );
  app.get(/^\/(?!api\/|health\/).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

app.use(errorHandler);

module.exports = app;