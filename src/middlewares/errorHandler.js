const logger = require('../utils/logger');

/**
 * Wraps a Telegraf handler so a thrown/rejected error is logged and the
 * user gets a friendly reply instead of the bot silently hanging or
 * crashing the whole update loop.
 */
function withErrorHandling(handler) {
  return async (ctx, next) => {
    try {
      await handler(ctx, next);
    } catch (error) {
      logger.error('Unhandled error in bot handler', {
        error: error.message,
        stack: error.stack,
        userId: ctx.from?.id,
        chatId: ctx.chat?.id,
        updateType: ctx.updateType,
      });

      try {
        await ctx.reply('⚠️ Something went wrong while processing your request. Please try again later.');
      } catch (replyError) {
        logger.error('Failed to send error reply to user', { error: replyError.message });
      }
    }
  };
}

/**
 * Registered via bot.catch() as a last-resort safety net for errors that
 * escape middleware (e.g. thrown from Telegraf's own update dispatch).
 */
function globalErrorHandler(error, ctx) {
  logger.error('Uncaught Telegraf error', {
    error: error.message,
    stack: error.stack,
    updateType: ctx?.updateType,
  });
}

module.exports = { withErrorHandling, globalErrorHandler };
