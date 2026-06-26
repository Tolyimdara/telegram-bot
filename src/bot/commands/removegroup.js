const groupService = require('../../services/groupService');
const { isValidGroupId } = require('../../utils/validators');
const logger = require('../../utils/logger');

async function removeGroupCommand(ctx) {
  const arg = ctx.message.text.split(/\s+/)[1];

  if (!isValidGroupId(arg)) {
    await ctx.reply('Usage: /removegroup <group_id>\nExample: /removegroup -1001234567890');
    return;
  }

  const group = await groupService.getGroupByTelegramId(arg);
  if (!group) {
    await ctx.reply(`No group found with ID ${arg}.`);
    return;
  }

  await groupService.removeGroup(arg);
  logger.info(`Admin removed group ${arg} (${group.groupTitle}) from database`, { adminId: ctx.from.id });

  await ctx.reply(`✅ Removed "${group.groupTitle}" (${arg}) from the database, including its event history.`);
}

module.exports = removeGroupCommand;
