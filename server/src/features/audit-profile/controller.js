'use strict';

const service = require('./service');
const asyncHandler = require('../../utils/asyncHandler');
const success = require('../../utils/response');

exports.list = asyncHandler(async (req, res) => {
  const items = await service.list(req.user._id, req.query);
  return success(res, 200, 'OK', { items });
});

exports.getProfile = asyncHandler(async (req, res) => {
  const u = await service.getProfile(req.user._id);
  return success(res, 200, 'OK', { user: u });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const u = await service.updateProfile(req.user._id, req.body);
  return success(res, 200, 'Updated', { user: u });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const r = await service.changePassword(req.user._id, req.body.current, req.body.next);
  return success(res, 200, 'Password changed', r);
});