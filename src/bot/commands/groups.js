const groupService = require('../../services/groupService');
const { escapeHtml } = require('../../utils/formatters');

const MAX_LISTED = 50;

async function groupsCommand(ctx) {
  const groups = await groupService.listGroups({ limit: MAX_LISTED });

  if (groups.length === 0) {
    await ctx.reply('No groups are currently tracked.');
    return;
  }

  const lines = groups.map((group, index) => [
    `${index + 1}.`,
    '',
    `Group Name: ${escapeHtml(group.groupTitle)}`,
    `ID: <code>${group.groupId}</code>`,
    `Status: ${group.isActive ? '✅ active' : '⚠️ inactive'}`,
  ].join('\n'));

  let footer = '';
  const totalGroups = await groupService.countGroups();
  if (totalGroups.total > MAX_LISTED) {
    footer = `\n\n…and ${totalGroups.total - MAX_LISTED} more. Use /exportcsv or /exportexcel for the full list.`;
  }

  await ctx.reply(`📋 <b>Tracked Groups (${groups.length} of ${totalGroups.total})</b>\n\n${lines.join('\n\n')}${footer}`, {
    parse_mode: 'HTML',
  });
}

module.exports = groupsCommand;
