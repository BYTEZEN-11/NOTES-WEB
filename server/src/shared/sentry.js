'use strict';

const { tryRequire } = require('./optional');
const logger = require('../config/logger');

let inited = false;

function init() {
  if (inited) return true;
  const Sentry = tryRequire('@sentry/node');
  const dsn = process.env.SENTRY_DSN;
  if (!Sentry || !dsn) {
    logger.warn('Sentry disabled (no @sentry/node or SENTRY_DSN)');
    return false;
  }
  try {
    Sentry.init({ dsn, environment: process.env.NODE_ENV || 'development' });
    inited = true;
    return true;
  } catch (err) {
    logger.warn('Sentry init failed:', err.message);
    return false;
  }
}

function capture(err, ctx) {
  const Sentry = tryRequire('@sentry/node');
  if (!Sentry || !inited) return;
  try { Sentry.captureException(err, { extra: ctx }); } catch {}
}

module.exports = { init, capture };