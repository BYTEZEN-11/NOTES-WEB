'use strict';

const { isEnabled } = require('../../shared/featureFlags');
const metrics = require('../../shared/metrics');
const sentry = require('../../shared/sentry');
const logger = require('../../config/logger');

module.exports = {
  name: 'observability',
  flag: () => isEnabled('observability'),
  basePath: '',
  router: () => {
    const r = require('express').Router();
    r.use('/', require('./routes'));
    return r;
  },
  models: () => [],
  init: async ({ app } = {}) => {
    try { sentry.init(); } catch (err) { logger.warn('sentry init:', err.message); }
    try {
      const mw = metrics.middleware();
      if (mw && app) app.use(mw);
    } catch (err) { logger.warn('metrics middleware:', err.message); }
  },
};