'use strict';

const winston = require('winston');
const { combine, timestamp, printf, colorize, errors, splat, json } = winston.format;

const isProduction = process.env.NODE_ENV === 'production';

const devFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}] ${stack || message}`;
});

const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  splat(),
  json()
);

const logger = winston.createLogger({
  level: isProduction ? 'info' : 'debug',
  format: isProduction ? prodFormat : combine(
    colorize(),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    splat(),
    devFormat
  ),
  transports: [new winston.transports.Console()],
  exitOnError: false,
});

const auditLogger = winston.createLogger({
  level: 'info',
  format: combine(timestamp(), errors({ stack: true }), splat(), json()),
  transports: [new winston.transports.Console()],
  exitOnError: false,
});

module.exports = logger;
module.exports.audit = auditLogger;