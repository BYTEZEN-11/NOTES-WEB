'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.set = asyncHandler(async (req, res) => {
  const r = await service.set(req.user._id, req.params.noteId, req.body.reminderAt);
  return success(res, 201, 'Reminder set', r);
});

exports.clear = asyncHandler(async (req, res) => {
  const r = await service.clear(req.user._id, req.params.noteId);
  return success(res, 200, 'Cleared', r);
});

exports.upcoming = asyncHandler(async (req, res) => {
  const items = await service.upcoming(req.user._id);
  return success(res, 200, 'OK', { items });
});