const { prisma } = require('../database/prismaClient');

/**
 * Records/updates a Telegram user we've observed (e.g. whoever added the
 * bot to a group, or a member whose role changed).
 */
async function upsertUser({ telegramUserId, username, firstName, lastName }) {
  if (!telegramUserId) return null;

  return prisma.user.upsert({
    where: { telegramUserId: BigInt(telegramUserId) },
    update: { username, firstName, lastName },
    create: {
      telegramUserId: BigInt(telegramUserId),
      username,
      firstName,
      lastName,
    },
  });
}

async function countUsers() {
  return prisma.user.count();
}

module.exports = { upsertUser, countUsers };
