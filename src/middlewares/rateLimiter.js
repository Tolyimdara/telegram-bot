const config = require('../config/env');
const logger = require('../utils/logger');

const { windowMs, maxRequests } = config.rateLimit;

// userId -> { count, windowStart }
const hits = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [userId, entry] of hits.entries()) {
    if (now - entry.windowStart > windowMs) hits.delete(userId);
  }
}, windowMs).unref?.();

/**
 * Global Telegraf middleware: sliding-window rate limit per user across
 * all commands/messages, independent of the per-command cooldown.
 */
async function rateLimiter(ctx, next) {
  const userId = ctx.from?.id;
  if (!userId) return next();

  const now = Date.now();
  const entry = hits.get(userId);

  if (!entry || now - entry.windowStart > windowMs) {
    hits.set(userId, { count: 1, windowStart: now });
    return next();
  }

  if (entry.count < maxRequests) {
    entry.count += 1;
    return next();
  }

  const retryAfterSec = Math.ceil((windowMs - (now - entry.windowStart)) / 1000);
  logger.warn(`Rate limit exceeded for user ${userId}`);
  await ctx.reply(`⏳ Too many requests. Please try again in ${retryAfterSec}s.`);
}

module.exports = rateLimiter;
