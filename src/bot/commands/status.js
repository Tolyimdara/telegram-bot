const { prisma } = require('../../database/prismaClient');
const statsService = require('../../services/statsService');

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

// Only ever invoked from the bot's private chat (no commands work inside
// groups), so this reports overall bot/monitoring health rather than a
// specific group's status — use /group <id> for that.
async function statusCommand(ctx) {
  let dbConnected = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbConnected = false;
  }

  const stats = await statsService.getStats();

  const lines = [
    '📡 <b>Monitoring Status</b>',
    '',
    `<b>Bot Uptime:</b> ${formatUptime(process.uptime())}`,
    `<b>Database:</b> ${dbConnected ? '✅ connected' : '❌ unreachable'}`,
    `<b>Groups Monitored:</b> ${stats.activeGroups} active / ${stats.totalGroups} total`,
  ];

  await ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
}

module.exports = statusCommand;
