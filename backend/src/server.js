import { loadEnv, getEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDb, disconnectDb } from './config/db.js';
import { createApp } from './app.js';

loadEnv();

const app = createApp();
const env = getEnv();
let server;

async function start() {
  await connectDb();
  server = app.listen(env.PORT, () => {
    logger.info(`${env.APP_NAME} API listening on ${env.PORT} (${env.NODE_ENV})`);
  });
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down');
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDb();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (err) => {
  logger.error({ err }, 'Unhandled rejection');
});

start().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
