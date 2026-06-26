const groupService = require('../../services/groupService');
const eventLogService = require('../../services/eventLogService');
const logger = require('../../utils/logger');
const { EVENT_TYPES } = require('../../config/constants');

/**
 * Fires on the `new_chat_title` message update. Keeps our stored
 * groupTitle in sync and records a TITLE_CHANGED audit event.
 */
async function handleTitleChanged(ctx) {
  const newTitle = ctx.message?.new_chat_title;
  if (!newTitle) return;

  const chat = ctx.chat;

  const existing = await groupService.getGroupByTelegramId(chat.id).catch(() => null);
  const oldTitle = existing?.groupTitle;

  await groupService.updateGroupTitle(chat.id, newTitle).catch(() => null);
  await eventLogService.logEvent(
    chat.id,
    EVENT_TYPES.TITLE_CHANGED,
    `Title changed from "${oldTitle || 'unknown'}" to "${newTitle}"`,
  );

  logger.info(`Group ${chat.id} title changed: "${oldTitle}" -> "${newTitle}"`);
}

module.exports = handleTitleChanged;
