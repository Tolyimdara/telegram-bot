const groupService = require('./groupService');
const userService = require('./userService');
const eventLogService = require('./eventLogService');

async function getStats() {
  const [groupCounts, totalUsers, totalEvents] = await Promise.all([
    groupService.countGroups(),
    userService.countUsers(),
    eventLogService.countEvents(),
  ]);

  return {
    totalGroups: groupCounts.total,
    activeGroups: groupCounts.active,
    inactiveGroups: groupCounts.inactive,
    totalUsers,
    totalEvents,
  };
}

module.exports = { getStats };
