const { Markup } = require('telegraf');
const config = require('../../config/env');

// Non-admins only ever see the "add to group" + "help" buttons. The admin
// additionally gets group-management buttons (which group registered,
// stats, settings) — those aren't just permission-gated on click, they're
// not shown at all to anyone else.
function buildStartKeyboard(isAdmin) {
  const rows = [[Markup.button.url('➕ Add Bot To Group', `https://t.me/${config.botUsername}?startgroup=true`)]];

  if (isAdmin) {
    rows.push([Markup.button.callback('📋 My Groups', 'menu_my_groups')]);
    rows.push([Markup.button.callback('📊 Statistics', 'menu_statistics')]);
    rows.push([Markup.button.callback('⚙️ Settings', 'menu_settings')]);
  }

  rows.push([Markup.button.callback('❓ Help', 'menu_help')]);

  return Markup.inlineKeyboard(rows);
}

async function startCommand(ctx) {
  const isAdmin = ctx.from?.id === config.adminId;
  await ctx.reply('Welcome to Group Monitor Bot\n\nChoose an option:', buildStartKeyboard(isAdmin));
}

module.exports = { startCommand, buildStartKeyboard };
