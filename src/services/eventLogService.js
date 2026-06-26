const { prisma } = require('../database/prismaClient');
const logger = require('../utils/logger');

async function logEvent(groupId, eventType, description = null) {
  try {
    return await prisma.eventLog.create({
      data: { groupId: BigInt(groupId), eventType, description },
    });
  } catch (error) {
    // Logging an event should never crash the calling handler.
    logger.error('Failed to write event log', { groupId: String(groupId), eventType, error: error.message });
    return null;
  }
}

async function listEvents({ groupId, limit = 100 } = {}) {
  return prisma.eventLog.findMany({
    where: groupId ? { groupId: BigInt(groupId) } : {},
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

async function countEvents() {
  return prisma.eventLog.count();
}

module.exports = { logEvent, listEvents, countEvents };
