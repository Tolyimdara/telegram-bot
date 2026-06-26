const groupService = require('../../services/groupService');
const { isValidGroupId } = require('../../utils/validators');
const { formatDate, escapeHtml } = require('../../utils/formatters');

async function groupCommand(ctx) {
  const arg = ctx.message.text.split(/\s+/)[1];

  if (!isValidGroupId(arg)) {
    await ctx.reply('Usage: /group <group_id>\nExample: /group -1001234567890');
    return;
  }

  const group = await groupService.getGroupByTelegramId(arg);
  if (!group) {
    await ctx.reply(`No group found with ID ${arg}.`);
    return;
  }

  const recentEvents = group.events
    .slice(0, 5)
    .map((e) => `• [${formatDate(e.createdAt)}] ${e.eventType}${e.description ? ` - ${escapeHtml(e.description)}` : ''}`)
    .join('\n');

  const lines = [
    `📋 <b>${escapeHtml(group.groupTitle)}</b>`,
    '',
    `<b>Group ID:</b> <code>${group.groupId}</code>`,
    `<b>Username:</b> ${group.groupUsername ? `@${escapeHtml(group.groupUsername)}` : 'none'}`,
    `<b>Type:</b> ${group.groupType}`,
    `<b>Member Count:</b> ${group.memberCount ?? 'unknown'}`,
    `<b>Invite Link:</b> ${group.inviteLink || 'unavailable'}`,
    `<b>Added By:</b> ${escapeHtml(group.addedByUsername || 'unknown')}`,
    `<b>Added At:</b> ${formatDate(group.addedAt)}`,
    `<b>Last Updated:</b> ${formatDate(group.updatedAt)}`,
    `<b>Active:</b> ${group.isActive ? 'yes' : 'no'}`,
    `<b>Whitelisted:</b> ${group.isWhitelisted ? 'yes' : 'no'}`,
    `<b>Blacklisted:</b> ${group.isBlacklisted ? 'yes' : 'no'}`,
    '',
    '<b>Recent Events:</b>',
    recentEvents || 'none',
  ];

  await ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
}

module.exports = groupCommand;
