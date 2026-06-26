const groupService = require('./groupService');
const eventLogService = require('./eventLogService');
const logger = require('../utils/logger');
const { EVENT_TYPES } = require('../config/constants');

// Telegram errors that mean "the bot is no longer in this chat" -- safe to
// deactivate the group instead of just logging a generic failure.
const BOT_GONE_ERROR_CODES = new Set([403]);

/**
 * Sends `message` (HTML) to every active group. Takes the Telegraf
 * `telegram` client as a parameter (rather than importing the bot module)
 * to avoid a circular dependency between bot/ and services/.
 */
async function broadcastToAllGroups(telegram, message) {
  const groups = await groupService.listActiveGroups();

  let sent = 0;
  let failed = 0;

  for (const group of groups) {
    try {
      await telegram.sendMessage(group.groupId.toString(), message, { parse_mode: 'HTML' });
      sent += 1;
    } catch (error) {
      failed += 1;
      const statusCode = error.response?.error_code;
      logger.warn(`Broadcast failed for group ${group.groupId}`, { error: error.message, statusCode });

      if (BOT_GONE_ERROR_CODES.has(statusCode)) {
        await groupService.deactivateGroup(group.groupId);
        await eventLogService.logEvent(group.groupId, EVENT_TYPES.BOT_REMOVED, 'Detected as removed during broadcast');
      }
    }
  }

  logger.info(`Broadcast complete: ${sent} sent, ${failed} failed, ${groups.length} total active groups`);
  return { sent, failed, total: groups.length };
}

module.exports = { broadcastToAllGroups };
