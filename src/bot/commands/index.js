const adminOnly = require('../../middlewares/adminOnly');
const privateOnly = require('../../middlewares/privateOnly');
const cooldown = require('../../middlewares/cooldown');
const { withErrorHandling } = require('../../middlewares/errorHandler');

const { startCommand, buildStartKeyboard } = require('./start');
const helpCommand = require('./help');
const pingCommand = require('./ping');
const statusCommand = require('./status');
const groupsCommand = require('./groups');
const groupCommand = require('./group');
const statsCommand = require('./stats');
const broadcastCommand = require('./broadcast');
const removeGroupCommand = require('./removegroup');
const whitelistCommand = require('./whitelist');
const blacklistCommand = require('./blacklist');
const exportCsvCommand = require('./exportcsv');
const exportExcelCommand = require('./exportexcel');

function registerCommands(bot) {
  // privateOnly comes first on every command: no command ever responds
  // inside a group, for anyone (including the admin) — groups are
  // monitored passively via event listeners only. All bot interaction
  // happens by messaging the bot directly.
  //
  // Within private chat, /start and /help are the only commands
  // non-admins can call — /start to get the "Add Bot To Group" link,
  // /help to get a brief explanation (helpCommand itself only reveals
  // the full command list to the admin). Every other command is
  // admin-only: this bot is a personal monitoring tool, not a public
  // utility.
  bot.command('start', privateOnly, cooldown('start'), withErrorHandling(startCommand));
  bot.command('help', privateOnly, cooldown('help'), withErrorHandling(helpCommand));
  bot.command('ping', privateOnly, adminOnly, cooldown('ping'), withErrorHandling(pingCommand));
  bot.command('status', privateOnly, adminOnly, cooldown('status'), withErrorHandling(statusCommand));

  bot.command('groups', privateOnly, adminOnly, cooldown('groups'), withErrorHandling(groupsCommand));
  bot.command('group', privateOnly, adminOnly, cooldown('group'), withErrorHandling(groupCommand));
  bot.command('stats', privateOnly, adminOnly, cooldown('stats'), withErrorHandling(statsCommand));
  bot.command('broadcast', privateOnly, adminOnly, cooldown('broadcast'), withErrorHandling(broadcastCommand));
  bot.command('removegroup', privateOnly, adminOnly, cooldown('removegroup'), withErrorHandling(removeGroupCommand));
  bot.command('whitelist', privateOnly, adminOnly, cooldown('whitelist'), withErrorHandling(whitelistCommand));
  bot.command('blacklist', privateOnly, adminOnly, cooldown('blacklist'), withErrorHandling(blacklistCommand));
  bot.command('exportcsv', privateOnly, adminOnly, cooldown('exportcsv'), withErrorHandling(exportCsvCommand));
  bot.command('exportexcel', privateOnly, adminOnly, cooldown('exportexcel'), withErrorHandling(exportExcelCommand));

  // ---- /start inline menu callbacks (only ever sent in private chat, ----
  // ---- since /start itself is privateOnly) ----
  bot.action('menu_help', withErrorHandling(async (ctx) => {
    await ctx.answerCbQuery();
    await helpCommand(ctx);
  }));

  bot.action('menu_my_groups', withErrorHandling(async (ctx) => {
    await ctx.answerCbQuery();
    await adminOnly(ctx, () => groupsCommand(ctx));
  }));

  bot.action('menu_statistics', withErrorHandling(async (ctx) => {
    await ctx.answerCbQuery();
    await adminOnly(ctx, () => statsCommand(ctx));
  }));

  bot.action('menu_settings', withErrorHandling(async (ctx) => {
    await ctx.answerCbQuery();
    await adminOnly(ctx, async () => {
      const config = require('../../config/env');
      await ctx.reply(
        [
          '⚙️ <b>Settings</b>',
          '',
          `Rate limit: ${config.rateLimit.maxRequests} requests / ${config.rateLimit.windowMs / 1000}s`,
          `Command cooldown: ${config.commandCooldownMs / 1000}s`,
          `Daily summary: ${config.enableDailySummary ? `enabled (${config.dailySummaryCron})` : 'disabled'}`,
        ].join('\n'),
        { parse_mode: 'HTML' },
      );
    });
  }));

  return bot;
}

module.exports = { registerCommands, buildStartKeyboard };
