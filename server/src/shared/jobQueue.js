'use strict';

const { tryRequire } = require('./optional');
const logger = require('../config/logger');

let bullmq = null;
let queue = null;

function init() {
  if (queue) return queue;
  bullmq = tryRequire('bullmq');
  if (!bullmq) {
    logger.warn('bullmq not installed — job queue unavailable');
    return null;
  }
  try {
    const { Queue } = bullmq;
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      logger.warn('REDIS_URL not set — job queue disabled');
      return null;
    }
    const connection = { connection: { url: redisUrl } };
    queue = { webhook: new Queue('webhooks', connection), reminders: new Queue('reminders', connection) };
    return queue;
  } catch (err) {
    logger.warn('bullmq init failed — job queue unavailable:', err.message);
    return null;
  }
}

async function enqueue(name, data) {
  const q = init();
  if (!q || !q[name]) return null;
  try {
    await q[name].add(name, data);
    return true;
  } catch (err) {
    logger.warn(`enqueue failed (${name}):`, err.message);
    return null;
  }
}

async function close() {
  if (!queue) return;
  for (const q of Object.values(queue)) {
    try { await q.close(); } catch {}
  }
}

module.exports = { init, enqueue, close };