const groupService = require('../../services/groupService');
const eventLogService = require('../../services/eventLogService');
const { isValidGroupId } = require('../../utils/validators');
const { EVENT_TYPES } = require('../../config/constants');

async function whitelistCommand(ctx) {
  const parts = ctx.message.text.split(/\s+/);
  const arg = parts[1];
  const mode = (parts[2] || 'on').toLowerCase();

  if (!isValidGroupId(arg) || !['on', 'off'].includes(mode)) {
    await ctx.reply('Usage: /whitelist <group_id> [on|off]\nExample: /whitelist -1001234567890 on');
    return;
  }

  const group = await groupService.getGroupByTelegramId(arg);
  if (!group) {
    await ctx.reply(`No group found with ID ${arg}.`);
    return;
  }

  const isWhitelisted = mode === 'on';
  await groupService.setWhitelist(arg, isWhitelisted);
  await eventLogService.logEvent(
    arg,
    EVENT_TYPES.GROUP_WHITELISTED,
    `Group ${isWhitelisted ? 'added to' : 'removed from'} whitelist by admin`,
  );

  await ctx.reply(`✅ "${group.groupTitle}" is now ${isWhitelisted ? 'whitelisted' : 'no longer whitelisted'}.`);
}

module.exports = whitelistCommand;
