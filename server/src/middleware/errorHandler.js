'use strict';

const { StatusCodes } = require('http-status-codes');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

const handleCastErrorDB = (err) =>
  ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);

const handleDuplicateFieldsDB = (_err) => {
  return ApiError.conflict('Duplicate field value. Please use another.');
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return ApiError.badRequest('Invalid input data', errors);
};

const handleJWTError = () => ApiError.unauthorized('Invalid token. Please log in again.');
const handleJWTExpiredError = () =>
  ApiError.unauthorized('Your token has expired. Please log in again.');

const errorHandler = (err, req, res, _next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  error.success = false;

  if (err instanceof mongoose.Error.CastError) error = handleCastErrorDB(err);
  if (err.code === 11000) error = handleDuplicateFieldsDB(err);
  if (err instanceof mongoose.Error.ValidationError) error = handleValidationErrorDB(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

  const isDev = process.env.NODE_ENV === 'development';
  const requestId = req.id || '-';
  logger.error(
    `[${requestId}] ${req.method} ${req.originalUrl} -> ${error.statusCode} ${error.message}`,
    isDev ? err.stack : undefined
  );

  const response = {
    success: false,
    message: error.statusCode >= 500 && !isDev
      ? 'Internal server error'
      : error.message || 'Internal server error',
  };
  if (error.details && (isDev || error.statusCode < 500)) response.details = error.details;
  if (isDev) response.stack = err.stack;

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;