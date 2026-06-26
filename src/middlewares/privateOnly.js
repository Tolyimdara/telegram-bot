/**
 * Telegraf middleware that silently drops a command if it wasn't sent in
 * the bot's private chat. Groups the bot is added to are monitored
 * passively (via my_chat_member/chat_member/new_chat_members/new_chat_title
 * event listeners, which don't go through this gate) — no one, including
 * the admin, can invoke a command inside a group. All bot interaction
 * happens by messaging the bot directly.
 */
async function privateOnly(ctx, next) {
  if (ctx.chat?.type !== 'private') return;
  return next();
}

module.exports = privateOnly;
