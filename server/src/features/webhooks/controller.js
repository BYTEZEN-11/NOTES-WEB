'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id);
  return success(res, 200, 'OK', { items });
});

exports.create = asyncHandler(async (req, res) => {
  const w = await service.create(req.user._id, req.body);
  return success(res, 201, 'Webhook created', { webhook: w });
});

exports.remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.user._id, req.params.id);
  return success(res, 200, 'Deleted', r);
});

exports.test = asyncHandler(async (req, res) => {
  const r = await service.test(req.user._id, req.params.id);
  return success(res, 200, 'Test sent', r);
});