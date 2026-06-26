const { Telegraf } = require('telegraf');
const config = require('../config/env');
const logger = require('../utils/logger');

const rateLimiter = require('../middlewares/rateLimiter');
const { globalErrorHandler, withErrorHandling } = require('../middlewares/errorHandler');

const { registerCommands } = require('./commands');
const handleMyChatMember = require('./handlers/myChatMember');
const handleChatMember = require('./handlers/chatMember');
const handleNewChatMembers = require('./handlers/newChatMembers');
const handleTitleChanged = require('./handlers/titleChanged');

// Update types the bot must explicitly opt into receiving (Telegram does
// not push chat_member/my_chat_member updates unless requested here).
const ALLOWED_UPDATES = ['message', 'callback_query', 'my_chat_member', 'chat_member'];

function createBot() {
  const bot = new Telegraf(config.botToken);

  bot.use(rateLimiter);

  registerCommands(bot);

  bot.on('my_chat_member', withErrorHandling(handleMyChatMember));
  bot.on('chat_member', withErrorHandling(handleChatMember));
  bot.on('new_chat_members', withErrorHandling(handleNewChatMembers));
  bot.on('new_chat_title', withErrorHandling(handleTitleChanged));

  bot.catch(globalErrorHandler);

  return bot;
}

async function launchBot(bot) {
  // bot.launch() in long-polling mode awaits the polling loop itself, which
  // only resolves once the bot is stopped — so it must NOT be awaited here,
  // or startup (Express, scheduler) would block forever. Fetch botInfo
  // up front instead so we can log/confirm a successful start immediately.
  const me = await bot.telegram.getMe();
  bot.botInfo = me;
  logger.info(`Bot launched as @${me.username} (id: ${me.id})`);

  bot.launch({ allowedUpdates: ALLOWED_UPDATES }).catch((error) => {
    logger.error('Bot polling loop exited with an error', { error: error.message, stack: error.stack });
  });
}

module.exports = { createBot, launchBot, ALLOWED_UPDATES };
