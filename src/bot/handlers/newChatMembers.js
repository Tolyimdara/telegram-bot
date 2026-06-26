const groupService = require('../../services/groupService');
const userService = require('../../services/userService');
const eventLogService = require('../../services/eventLogService');
const notifyAdminService = require('../../services/notifyAdminService');
const logger = require('../../utils/logger');
const { EVENT_TYPES } = require('../../config/constants');

/**
 * Fires on the classic `new_chat_members` message update. my_chat_member
 * is the primary/reliable signal for bot-join detection, but this acts as
 * a fallback (in case my_chat_member is ever missed) and also powers the
 * "auto welcome message" bonus feature for newly joined humans.
 */
async function handleNewChatMembers(ctx) {
  const newMembers = ctx.message?.new_chat_members;
  if (!newMembers || newMembers.length === 0) return;

  const chat = ctx.chat;
  const me = await ctx.telegram.getMe();
  const botWasAdded = newMembers.some((m) => m.id === me.id);

  if (botWasAdded) {
    const existing = await groupService.getGroupByTelegramId(chat.id).catch(() => null);
    if (existing) return; // already handled by my_chat_member

    const actor = ctx.from;
    if (actor) {
      await userService.upsertUser({
        telegramUserId: actor.id,
        username: actor.username,
        firstName: actor.first_name,
        lastName: actor.last_name,
      });
    }

    const group = await groupService.upsertGroup({
      groupId: chat.id,
      groupTitle: chat.title || 'Untitled group',
      groupUsername: chat.username || null,
      groupType: chat.type,
      inviteLink: null,
      memberCount: null,
      addedByUserId: actor?.id || null,
      addedByUsername: actor?.username || actor?.first_name || null,
    });

    await eventLogService.logEvent(chat.id, EVENT_TYPES.BOT_ADDED, `Added by ${actor?.username || actor?.id || 'unknown'} (fallback handler)`);
    await notifyAdminService.notifyGroupAdded(ctx.telegram, group);
    logger.info(`Bot added (fallback new_chat_members handler) to "${chat.title}" (${chat.id})`);
    return;
  }

  // Auto welcome message for newly joined humans (bonus feature).
  const humanNames = newMembers.filter((m) => !m.is_bot).map((m) => m.first_name || m.username).filter(Boolean);
  if (humanNames.length > 0) {
    try {
      await ctx.reply(`👋 Welcome to the group, ${humanNames.join(', ')}!`);
    } catch (error) {
      logger.warn(`Failed to send welcome message in chat ${chat.id}`, { error: error.message });
    }
  }
}

module.exports = handleNewChatMembers;
