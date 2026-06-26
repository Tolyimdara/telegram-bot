const { prisma } = require('../database/prismaClient');

async function getHealth(req, res) {
  let dbConnected = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbConnected = false;
  }

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: dbConnected ? 'connected' : 'unreachable',
  });
}

module.exports = { getHealth };
