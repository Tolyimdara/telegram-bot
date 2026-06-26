const broadcastService = require('../../services/broadcastService');
const { isNonEmptyString } = require('../../utils/validators');
const logger = require('../../utils/logger');

async function broadcastCommand(ctx) {
  const message = ctx.message.text.replace(/^\/broadcast(@\S+)?\s*/, '');

  if (!isNonEmptyString(message)) {
    await ctx.reply('Usage: /broadcast <message>\nThe message is sent (as HTML) to every active group.');
    return;
  }

  await ctx.reply('📣 Broadcasting message to all active groups...');

  const result = await broadcastService.broadcastToAllGroups(ctx.telegram, message);
  logger.info('Admin triggered broadcast', { adminId: ctx.from.id, ...result });

  await ctx.reply(
    `✅ Broadcast complete.\n\nSent: ${result.sent}\nFailed: ${result.failed}\nTotal active groups: ${result.total}`,
  );
}

module.exports = broadcastCommand;
