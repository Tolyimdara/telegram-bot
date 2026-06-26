const config = require('../config/env');

// `${userId}:${commandName}` -> last invocation timestamp (ms)
const lastInvocation = new Map();

/**
 * Per-command cooldown, separate from the global rate limiter. Prevents a
 * user from double-tapping the same command (e.g. accidental double send,
 * or spamming /broadcast) within COMMAND_COOLDOWN_MS.
 */
function cooldown(commandName) {
  return async (ctx, next) => {
    const userId = ctx.from?.id;
    if (!userId) return next();

    const key = `${userId}:${commandName}`;
    const now = Date.now();
    const last = lastInvocation.get(key);

    if (last && now - last < config.commandCooldownMs) {
      const waitSec = Math.ceil((config.commandCooldownMs - (now - last)) / 1000);
      await ctx.reply(`⏳ Please wait ${waitSec}s before using /${commandName} again.`);
      return;
    }

    lastInvocation.set(key, now);
    return next();
  };
}

module.exports = cooldown;
