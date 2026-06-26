const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

// Telegram chat/user ids are stored as BigInt in Postgres. Patch BigInt so
// JSON.stringify (used by Express res.json) doesn't throw "Do not know how
// to serialize a BigInt". This must run before any controller serializes a
// Prisma row.
// eslint-disable-next-line no-extend-native
BigInt.prototype.toJSON = function toJSON() {
  return this.toString();
};

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' },
  ],
});

prisma.$on('error', (event) => logger.error('Prisma error', event));
prisma.$on('warn', (event) => logger.warn('Prisma warning', event));

async function connectDatabase() {
  await prisma.$connect();
  logger.info('Connected to PostgreSQL via Prisma');
}

async function disconnectDatabase() {
  await prisma.$disconnect();
  logger.info('Disconnected from PostgreSQL');
}

module.exports = { prisma, connectDatabase, disconnectDatabase };
