const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Telegraf middleware that restricts a command to ADMIN_ID only.
 * Usage: bot.command('stats', adminOnly, statsCommand)
 */
async function adminOnly(ctx, next) {
  const userId = ctx.from?.id;

  if (userId !== config.adminId) {
    logger.warn(`Unauthorized admin command attempt by user ${userId} (${ctx.from?.username || 'no-username'})`);
    await ctx.reply('🚫 This command is restricted to the bot administrator.');
    return;
  }

  return next();
}

module.exports = adminOnly;
