const env = require('./src/config/env');
const logger = require('./src/config/logger');
const { connectDB, disconnectDB } = require('./src/config/db');
const { initRedis, disconnectRedis } = require('./src/config/redis');
const app = require('./src/app');

let server;

const shutdown = async (signal, exitCode = 0) => {
  logger.info({ signal }, 'Shutting down server gracefully');

  if (server) {
    await new Promise((resolve) => {
      server.close(() => {
        logger.info('HTTP server closed');
        resolve();
      });
    });
  }

  await Promise.allSettled([disconnectDB(), disconnectRedis()]);
  process.exit(exitCode);
};

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception');
  shutdown('uncaughtException', 1);
});

process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, 'Unhandled promise rejection');
  shutdown('unhandledRejection', 1);
});

process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('SIGINT', () => shutdown('SIGINT', 0));

const start = async () => {
  try {
    await connectDB();
    initRedis();

    server = app.listen(env.port, () => {
      logger.info({ port: env.port, env: env.nodeEnv }, 'InstaConnect server listening');
    });
  } catch (err) {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
};

start();
