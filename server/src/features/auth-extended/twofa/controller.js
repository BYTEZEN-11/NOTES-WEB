'use strict';

const service = require('./service');
const asyncHandler = require('../../../utils/asyncHandler');
const success = require('../../../utils/response');

exports.setup = asyncHandler(async (req, res) => {
  const out = await service.setup(req.user._id);
  return success(res, 200, 'Scan QR with authenticator', out);
});

exports.verify = asyncHandler(async (req, res) => {
  const r = await service.verify(req.user._id, req.body.code);
  return success(res, 200, '2FA enabled', r);
});

exports.disable = asyncHandler(async (req, res) => {
  const r = await service.disable(req.user._id, req.body.code);
  return success(res, 200, '2FA disabled', r);
});