'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.create = asyncHandler(async (req, res) => {
  const link = await service.create(req.user._id, req.body);
  return success(res, 201, 'Share created', { share: link });
});

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id, req.query);
  return success(res, 200, 'OK', { items });
});

exports.remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.user._id, req.params.id);
  return success(res, 200, 'Revoked', r);
});

exports.publicGet = asyncHandler(async (req, res) => {
  const out = await service.publicGet(req.params.slug);
  return success(res, 200, 'OK', out);
});