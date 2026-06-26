const eventLogService = require('../../services/eventLogService');
const userService = require('../../services/userService');
const logger = require('../../utils/logger');
const { EVENT_TYPES } = require('../../config/constants');

/**
 * Fires when ANY member's status changes in a tracked chat (not just the
 * bot's own). Used for the "admin activity log" bonus feature: detect
 * when a regular member gets promoted/demoted to/from administrator.
 * Requires the bot to be an administrator in the chat to receive this
 * update at all.
 */
async function handleChatMember(ctx) {
  const update = ctx.chatMember;
  if (!update) return;

  const chat = update.chat;
  if (chat.type === 'private') return;

  const oldStatus = update.old_chat_member.status;
  const newStatus = update.new_chat_member.status;
  if (oldStatus === newStatus) return;

  const member = update.new_chat_member.user;

  await userService.upsertUser({
    telegramUserId: member.id,
    username: member.username,
    firstName: member.first_name,
    lastName: member.last_name,
  });

  const promoted = newStatus === 'administrator' && oldStatus !== 'administrator';
  const demoted = oldStatus === 'administrator' && newStatus !== 'administrator';

  if (promoted || demoted) {
    const description = `${member.username || member.id} ${promoted ? 'promoted to administrator' : 'demoted from administrator'}`;
    await eventLogService.logEvent(chat.id, EVENT_TYPES.ADMIN_CHANGED, description);
    logger.info(`${description} in group ${chat.id}`);
  }
}

module.exports = handleChatMember;
