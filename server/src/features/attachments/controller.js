'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.upload = asyncHandler(async (req, res) => {
  const att = await service.upload(req.user._id, req.params.id, req.file);
  return success(res, 201, 'Uploaded', { attachment: att });
});

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id, req.params.noteId);
  return success(res, 200, 'OK', { items });
});

exports.remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.user._id, req.params.id);
  return success(res, 200, 'Deleted', r);
});