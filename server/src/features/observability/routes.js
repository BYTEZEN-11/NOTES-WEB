'use strict';

const router = require('express').Router();
const metrics = require('../../shared/metrics');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

router.get('/metrics', asyncHandler(async (_req, res) => { await metrics.expose(_req, res); }));

router.post('/errors', asyncHandler(async (req, res) => {
  const { message, stack, source } = req.body || {};
  const { capture } = require('../../shared/sentry');
  capture(new Error(message || 'client-reported error'), { stack, source });
  return success(res, 202, 'received');
}));

module.exports = router;