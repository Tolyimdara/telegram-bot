const groupService = require('../../services/groupService');
const userService = require('../../services/userService');
const eventLogService = require('../../services/eventLogService');
const notifyAdminService = require('../../services/notifyAdminService');
const logger = require('../../utils/logger');
const { EVENT_TYPES, ACTIVE_STATUSES, INACTIVE_STATUSES } = require('../../config/constants');

const ADMIN_PERMISSION_KEYS = [
  'can_change_info',
  'can_delete_messages',
  'can_invite_users',
  'can_restrict_members',
  'can_pin_messages',
  'can_promote_members',
  'can_manage_chat',
  'can_manage_video_chats',
];

function diffPermissions(oldMember, newMember) {
  const changed = [];
  for (const key of ADMIN_PERMISSION_KEYS) {
    if (Boolean(oldMember?.[key]) !== Boolean(newMember?.[key])) {
      changed.push(key);
    }
  }
  return changed;
}

async function safeGetMemberCount(telegram, chatId) {
  try {
    return await telegram.getChatMembersCount(chatId);
  } catch {
    return null;
  }
}

async function safeExportInviteLink(telegram, chatId) {
  try {
    return await telegram.exportChatInviteLink(chatId);
  } catch {
    return null;
  }
}

/**
 * Fires whenever the BOT's own membership/role in a chat changes:
 * added, removed, promoted, demoted, or permission set changed.
 * This is the most reliable signal for join/leave detection (unlike
 * new_chat_members, it fires even with privacy mode enabled).
 */
async function handleMyChatMember(ctx) {
  const update = ctx.myChatMember;
  if (!update) return;

  const chat = update.chat;
  if (chat.type === 'private') return;

  const oldStatus = update.old_chat_member.status;
  const newStatus = update.new_chat_member.status;
  const actor = update.from;

  const wasActive = ACTIVE_STATUSES.includes(oldStatus);
  const isActive = ACTIVE_STATUSES.includes(newStatus);

  if (!wasActive && isActive) {
    await handleBotAdded(ctx, chat, actor, update.new_chat_member);
    return;
  }

  if (wasActive && !isActive) {
    await handleBotRemoved(ctx, chat);
    return;
  }

  if (wasActive && isActive && oldStatus !== newStatus) {
    await handleBotRoleChanged(chat, oldStatus, newStatus);
    return;
  }

  if (wasActive && isActive && oldStatus === 'administrator' && newStatus === 'administrator') {
    const changedPermissions = diffPermissions(update.old_chat_member, update.new_chat_member);
    if (changedPermissions.length > 0) {
      await eventLogService.logEvent(
        chat.id,
        EVENT_TYPES.PERMISSIONS_CHANGED,
        `Bot permissions changed: ${changedPermissions.join(', ')}`,
      );
      logger.info(`Bot permissions changed in chat ${chat.id}: ${changedPermissions.join(', ')}`);
    }
  }
}

async function handleBotAdded(ctx, chat, actor, newMember) {
  const existing = await groupService.getGroupByTelegramId(chat.id).catch(() => null);

  if (existing?.isBlacklisted) {
    logger.warn(`Bot was added to blacklisted group ${chat.id} (${chat.title}) - leaving automatically`);
    await notifyAdminService.notifyAdmin(
      ctx.telegram,
      `🚫 <b>Blacklisted Group</b>\n\nBot was re-added to a blacklisted group and left automatically.\n\n<b>Group:</b> ${chat.title}\n<b>ID:</b> <code>${chat.id}</code>`,
    );
    await ctx.telegram.leaveChat(chat.id).catch(() => null);
    return;
  }

  const [memberCount, inviteLink] = await Promise.all([
    safeGetMemberCount(ctx.telegram, chat.id),
    safeExportInviteLink(ctx.telegram, chat.id),
  ]);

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
    inviteLink,
    memberCount,
    addedByUserId: actor?.id || null,
    addedByUsername: actor?.username || actor?.first_name || null,
  });

  await eventLogService.logEvent(chat.id, EVENT_TYPES.BOT_ADDED, `Added by ${actor?.username || actor?.id || 'unknown'}`);

  logger.info(`Bot added to group "${chat.title}" (${chat.id}) by ${actor?.username || actor?.id}`);

  await notifyAdminService.notifyGroupAdded(ctx.telegram, group);

  try {
    await ctx.telegram.sendMessage(
      chat.id,
      'Hello everyone 👋\n\nThank you for adding me.\nI am now monitoring this group.',
    );
  } catch (error) {
    logger.warn(`Failed to send welcome message to group ${chat.id}`, { error: error.message });
  }

  if (newMember.status === 'administrator') {
    await eventLogService.logEvent(chat.id, EVENT_TYPES.ADMIN_CHANGED, 'Bot was added directly as administrator');
  }
}

async function handleBotRemoved(ctx, chat) {
  const group = await groupService.deactivateGroup(chat.id).catch(() => null);
  await eventLogService.logEvent(chat.id, EVENT_TYPES.BOT_REMOVED, 'Bot removed/kicked from group');

  logger.info(`Bot removed from group "${chat.title}" (${chat.id})`);

  await notifyAdminService.notifyGroupRemoved(ctx.telegram, {
    groupId: chat.id,
    groupTitle: group?.groupTitle || chat.title || 'Unknown group',
  });
}

async function handleBotRoleChanged(chat, oldStatus, newStatus) {
  const description = `Bot role changed from ${oldStatus} to ${newStatus}`;
  await eventLogService.logEvent(chat.id, EVENT_TYPES.ADMIN_CHANGED, description);
  logger.info(`${description} in group ${chat.id}`);
}

module.exports = handleMyChatMember;
