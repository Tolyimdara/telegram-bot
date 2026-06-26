const statsService = require('../../services/statsService');

async function statsCommand(ctx) {
  const stats = await statsService.getStats();

  const lines = [
    '📊 <b>Bot Statistics</b>',
    '',
    `<b>Total Groups:</b> ${stats.totalGroups}`,
    `<b>Active Groups:</b> ${stats.activeGroups}`,
    `<b>Inactive Groups:</b> ${stats.inactiveGroups}`,
    `<b>Total Users:</b> ${stats.totalUsers}`,
    `<b>Total Events:</b> ${stats.totalEvents}`,
  ];

  await ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
}

module.exports = statsCommand;
