'use strict';

const { StatusCodes } = require('http-status-codes');

class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg = 'Bad request', details) {
    return new ApiError(StatusCodes.BAD_REQUEST, msg, details);
  }
  static unauthorized(msg = 'Unauthorized') {
    return new ApiError(StatusCodes.UNAUTHORIZED, msg);
  }
  static forbidden(msg = 'Forbidden') {
    return new ApiError(StatusCodes.FORBIDDEN, msg);
  }
  static notFound(msg = 'Not found') {
    return new ApiError(StatusCodes.NOT_FOUND, msg);
  }
  static conflict(msg = 'Conflict') {
    return new ApiError(StatusCodes.CONFLICT, msg);
  }
  static internal(msg = 'Internal server error') {
    return new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, msg);
  }
}

module.exports = ApiError;
