const { prisma } = require('../database/prismaClient');
const logger = require('../utils/logger');

/**
 * Creates the group row if it doesn't exist yet, or updates it (and
 * reactivates it) if it does. Used both on bot-join and on periodic
 * metadata refreshes (title/member count changes).
 */
async function upsertGroup({
  groupId,
  groupTitle,
  groupUsername,
  groupType,
  inviteLink,
  memberCount,
  addedByUserId,
  addedByUsername,
}) {
  const group = await prisma.group.upsert({
    where: { groupId: BigInt(groupId) },
    update: {
      groupTitle,
      groupUsername,
      groupType,
      inviteLink,
      memberCount,
      isActive: true,
    },
    create: {
      groupId: BigInt(groupId),
      groupTitle,
      groupUsername,
      groupType,
      inviteLink,
      memberCount,
      addedByUserId: addedByUserId ? BigInt(addedByUserId) : null,
      addedByUsername,
    },
  });

  logger.info(`Group upserted: ${groupTitle} (${groupId})`);
  return group;
}

async function deactivateGroup(groupId) {
  return prisma.group.update({
    where: { groupId: BigInt(groupId) },
    data: { isActive: false },
  });
}

async function updateGroupTitle(groupId, groupTitle) {
  return prisma.group.update({
    where: { groupId: BigInt(groupId) },
    data: { groupTitle },
  });
}

async function updateMemberCount(groupId, memberCount) {
  return prisma.group.update({
    where: { groupId: BigInt(groupId) },
    data: { memberCount },
  });
}

async function getGroupByTelegramId(groupId) {
  return prisma.group.findUnique({
    where: { groupId: BigInt(groupId) },
    include: { events: { orderBy: { createdAt: 'desc' }, take: 20 } },
  });
}

async function listGroups({ activeOnly = false, limit = 100 } = {}) {
  return prisma.group.findMany({
    where: activeOnly ? { isActive: true } : {},
    orderBy: { addedAt: 'desc' },
    take: limit,
  });
}

async function listActiveGroups() {
  return prisma.group.findMany({ where: { isActive: true } });
}

async function removeGroup(groupId) {
  return prisma.group.delete({ where: { groupId: BigInt(groupId) } });
}

async function setWhitelist(groupId, isWhitelisted) {
  return prisma.group.update({
    where: { groupId: BigInt(groupId) },
    data: { isWhitelisted, isBlacklisted: isWhitelisted ? false : undefined },
  });
}

async function setBlacklist(groupId, isBlacklisted) {
  return prisma.group.update({
    where: { groupId: BigInt(groupId) },
    data: { isBlacklisted, isWhitelisted: isBlacklisted ? false : undefined },
  });
}

async function countGroups() {
  const [total, active] = await Promise.all([
    prisma.group.count(),
    prisma.group.count({ where: { isActive: true } }),
  ]);
  return { total, active, inactive: total - active };
}

module.exports = {
  upsertGroup,
  deactivateGroup,
  updateGroupTitle,
  updateMemberCount,
  getGroupByTelegramId,
  listGroups,
  listActiveGroups,
  removeGroup,
  setWhitelist,
  setBlacklist,
  countGroups,
};
