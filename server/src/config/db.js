'use strict';

const mongoose = require('mongoose');
const logger = require('./logger');

const RECONNECT_DELAY_MS = 5000;
const MAX_POOL_SIZE = Number(process.env.MONGO_POOL_SIZE) || 50;
const SERVER_SELECTION_TIMEOUT_MS = 10_000;

let reconnectTimer = null;

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set');

  mongoose.set('bufferCommands', false);
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    logger.info('✅ MongoDB connected');
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  });
  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
    scheduleReconnect();
  });
  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected');
  });

  const isProduction = process.env.NODE_ENV === 'production';

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
    maxPoolSize: MAX_POOL_SIZE,
    autoIndex: !isProduction,
  });

  if (isProduction) {
    try {
      const Note = require('../models/Note.model');
      const User = require('../models/User.model');
      const TokenBlacklist = require('../models/TokenBlacklist.model');
      const models = [Note, User, TokenBlacklist];
      try {
        const featuresRegistry = require('../features');
        if (featuresRegistry && typeof featuresRegistry.modules === 'function') {
          for (const mod of featuresRegistry.modules()) {
            try {
              if (typeof mod.models === 'function') {
                const ms = mod.models();
                if (Array.isArray(ms)) models.push(...ms);
              }
            } catch (innerErr) {
              logger.warn(`feature [${mod.name || '?'}] models() skipped:`, innerErr.message);
            }
          }
        }
      } catch (featErr) {
        logger.warn('feature registry not available during index sync:', featErr.message);
      }
      await Promise.all(models.filter(Boolean).map((m) => m.syncIndexes()));
      logger.info('MongoDB indexes synced');
    } catch (err) {
      logger.error('Index sync failed (non-fatal):', err.message);
    }
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return; 
  if (mongoose.connection.readyState === 2 || mongoose.connection.readyState === 1) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    logger.info('Attempting MongoDB reconnect...');
    mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
      maxPoolSize: MAX_POOL_SIZE,
    }).catch((err) => {
      logger.error('Reconnect attempt failed:', err.message);
      scheduleReconnect();
    });
  }, RECONNECT_DELAY_MS);
  reconnectTimer.unref?.();
}

module.exports = connectDB;