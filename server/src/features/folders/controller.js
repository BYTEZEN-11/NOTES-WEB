'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id);
  return success(res, 200, 'OK', { items });
});

exports.create = asyncHandler(async (req, res) => {
  const f = await service.create(req.user._id, req.body);
  return success(res, 201, 'Folder created', { folder: f });
});

exports.update = asyncHandler(async (req, res) => {
  const f = await service.update(req.user._id, req.params.id, req.body);
  return success(res, 200, 'Folder updated', { folder: f });
});

exports.remove = asyncHandler(async (req, res) => {
  const f = await service.remove(req.user._id, req.params.id);
  return success(res, 200, 'Folder deleted', { folder: f });
});