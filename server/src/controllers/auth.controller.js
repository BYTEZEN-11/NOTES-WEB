'use strict';

const { StatusCodes } = require('http-status-codes');
const authService = require('../services/auth.service');
const success = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return success(res, StatusCodes.CREATED, 'Account created', result);
});

exports.login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return success(res, StatusCodes.OK, 'Logged in', result);
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const result = await authService.refresh(refreshToken);
  return success(res, StatusCodes.OK, 'Token refreshed', result);
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user, req.tokenDecoded, req.token);
  return success(res, StatusCodes.OK, 'Logged out');
});

exports.me = asyncHandler(async (req, res) => {
  const user = await authService.me(req.user);
  return success(res, StatusCodes.OK, 'Profile', { user });
});
