'use strict';

const { tryRequire } = require('./optional');
const logger = require('../config/logger');

let client = null;
let registry = null;
let httpReqDuration = null;

function init() {
  if (client) return { client, registry, httpReqDuration };
  const promClient = tryRequire('prom-client');
  if (!promClient) {
    logger.warn('prom-client not installed — metrics disabled');
    return null;
  }
  client = promClient;
  registry = new promClient.Registry();
  promClient.collectDefaultMetrics({ register: registry });
  httpReqDuration = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [registry],
  });
  return { client, registry, httpReqDuration };
}

function middleware() {
  return (req, res, next) => {
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      try {
        const ns = Number(process.hrtime.bigint() - start);
        const seconds = ns / 1e9;
        const route = (req.route && req.route.path) || req.path || 'unknown';
        if (httpReqDuration) httpReqDuration.labels(req.method, route, String(res.statusCode)).observe(seconds);
      } catch {}
    });
    next();
  };
}

async function expose(_req, res) {
  const initd = init();
  if (!initd) return res.status(503).type('text/plain').send('# metrics disabled');
  res.set('Content-Type', initd.registry.contentType);
  res.end(await initd.registry.metrics());
}

module.exports = { init, middleware, expose };