const config = require('./config/env');
const logger = require('./utils/logger');
const { connectDatabase, disconnectDatabase } = require('./database/prismaClient');
const createApp = require('./app');
const { createBot, launchBot } = require('./bot');
const schedulerService = require('./services/schedulerService');

let httpServer;
let bot;

async function start() {
  await connectDatabase();

  bot = createBot();
  await launchBot(bot);

  schedulerService.startScheduledJobs(bot.telegram);

  const app = createApp();
  httpServer = app.listen(config.port, () => {
    logger.info(`Dashboard API listening on port ${config.port}`);
  });
}

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully...`);

  schedulerService.stopScheduledJobs();
  bot?.stop(signal);
  httpServer?.close();
  await disconnectDatabase();

  logger.info('Shutdown complete');
  process.exit(0);
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: reason?.message || reason });
});

start().catch((error) => {
  logger.error('Fatal error during startup', { error: error.message, stack: error.stack });
  process.exit(1);
});
