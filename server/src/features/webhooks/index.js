'use strict';

const { isEnabled } = require('../../shared/featureFlags');
const logger = require('../../config/logger');
const svc = require('./service');

async function processQueue() {
  const { init: initQueue } = require('../../shared/jobQueue');
  const q = initQueue();
  if (!q) return;
  const Worker = require('bullmq').Worker;
  const worker = new Worker('webhooks', async (job) => {
    const { ownerId, event, payload } = job.data || {};
    if (!ownerId) return;
    try { await svc.dispatchEvent(ownerId, event, payload); } catch (err) { logger.warn('webhook dispatch error:', err.message); }
  }, q.webhook.opts);
  worker.on('error', (err) => logger.warn('webhook worker error:', err.message));
}

module.exports = {
  name: 'webhooks',
  flag: () => isEnabled('webhooks'),
  basePath: '/api/v1/webhooks',
  router: () => require('./routes'),
  models: () => {
    try { return [require('./model')]; } catch { return []; }
  },
  init: async () => {
    svc.installHooks();
    try { await processQueue(); } catch (err) { logger.warn('webhook worker start skipped:', err.message); }
  },
};