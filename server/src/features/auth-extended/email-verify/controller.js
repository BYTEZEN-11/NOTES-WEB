'use strict';

const User = require('../../../models/User.model');
const service = require('./service');
const asyncHandler = require('../../../utils/asyncHandler');
const success = require('../../../utils/response');

exports.requestVerify = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return success(res, 404, 'Not found');
  const r = await service.requestVerify(user);
  return success(res, 200, 'Verification email sent', r);
});

exports.verify = asyncHandler(async (req, res) => {
  const r = await service.verifyEmail(req.params.token);
  return success(res, 200, 'Email verified', r);
});

exports.requestReset = asyncHandler(async (req, res) => {
  const r = await service.requestReset(req.body.email);
  return success(res, 200, 'If that email exists, a reset link was sent', { sent: r.sent });
});

exports.confirmReset = asyncHandler(async (req, res) => {
  const r = await service.confirmReset(req.body.token, req.body.password);
  return success(res, 200, 'Password reset', r);
});