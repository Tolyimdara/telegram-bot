const groupService = require('../../services/groupService');
const eventLogService = require('../../services/eventLogService');
const { isValidGroupId } = require('../../utils/validators');
const { EVENT_TYPES } = require('../../config/constants');
const logger = require('../../utils/logger');

async function blacklistCommand(ctx) {
  const parts = ctx.message.text.split(/\s+/);
  const arg = parts[1];
  const mode = (parts[2] || 'on').toLowerCase();

  if (!isValidGroupId(arg) || !['on', 'off'].includes(mode)) {
    await ctx.reply('Usage: /blacklist <group_id> [on|off]\nExample: /blacklist -1001234567890 on');
    return;
  }

  const group = await groupService.getGroupByTelegramId(arg);
  if (!group) {
    await ctx.reply(`No group found with ID ${arg}.`);
    return;
  }

  const isBlacklisted = mode === 'on';
  await groupService.setBlacklist(arg, isBlacklisted);
  await eventLogService.logEvent(
    arg,
    EVENT_TYPES.GROUP_BLACKLISTED,
    `Group ${isBlacklisted ? 'added to' : 'removed from'} blacklist by admin`,
  );

  if (isBlacklisted && group.isActive) {
    try {
      await ctx.telegram.leaveChat(arg);
      await groupService.deactivateGroup(arg);
      logger.info(`Bot left blacklisted group ${arg} immediately after blacklisting`);
    } catch (error) {
      logger.warn(`Failed to leave blacklisted group ${arg}`, { error: error.message });
    }
  }

  await ctx.reply(`✅ "${group.groupTitle}" is now ${isBlacklisted ? 'blacklisted (bot will leave automatically)' : 'no longer blacklisted'}.`);
}

module.exports = blacklistCommand;
