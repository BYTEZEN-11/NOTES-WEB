'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const out = await service.list(req.user._id, req.query);
  return success(res, 200, 'OK', out);
});

exports.restore = asyncHandler(async (req, res) => {
  const note = await service.restore(req.user._id, req.params.id);
  return success(res, 200, 'Restored', { note });
});

exports.remove = asyncHandler(async (req, res) => {
  const note = await service.hardDelete(req.user._id, req.params.id);
  return success(res, 200, 'Deleted permanently', { note });
});

exports.empty = asyncHandler(async (req, res) => {
  const out = await service.empty(req.user._id);
  return success(res, 200, 'Trash emptied', out);
});

exports.softDelete = asyncHandler(async (req, res) => {
  const note = await service.softDelete(req.user._id, req.params.id);
  return success(res, 200, 'Moved to trash', { note });
});