'use strict';

require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./config/logger');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    await connectDB();
    const server = http.createServer(app);

    server.listen(PORT, () => {
      logger.info(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      logger.info(`${signal} received. Closing server...`);
      server.close(async () => {
        try {
          await mongoose.disconnect();
          logger.info('MongoDB disconnected.');
        } catch (err) {
          logger.error('Error during MongoDB disconnect:', err.message);
        }
        logger.info('HTTP server closed.');
        process.exit(0);
      });
      setTimeout(() => {
        logger.error('Forced shutdown after 10s');
        process.exit(1);
      }, 10_000).unref();
    };

    process.on('unhandledRejection', (err) => {
      logger.error('UNHANDLED REJECTION:', err);
      shutdown('unhandledRejection').catch(() => process.exit(1));
    });
    process.on('uncaughtException', (err) => {
      logger.error('UNCAUGHT EXCEPTION:', err);
      shutdown('uncaughtException').catch(() => process.exit(1));
    });
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();