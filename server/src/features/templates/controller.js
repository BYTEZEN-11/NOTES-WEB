'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id);
  return success(res, 200, 'OK', { items });
});

exports.create = asyncHandler(async (req, res) => {
  const item = await service.create(req.user._id, req.body);
  return success(res, 201, 'Template created', { template: item });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await service.update(req.user._id, req.params.id, req.body);
  return success(res, 200, 'Template updated', { template: item });
});

exports.remove = asyncHandler(async (req, res) => {
  const item = await service.remove(req.user._id, req.params.id);
  return success(res, 200, 'Template deleted', { template: item });
});

exports.seed = asyncHandler(async (req, res) => {
  await service.seedDefaults(req.user._id);
  return success(res, 201, 'Seeded defaults');
});