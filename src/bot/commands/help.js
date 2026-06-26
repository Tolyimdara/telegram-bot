const config = require('../../config/env');

const ADMIN_COMMANDS = [
  ['/help', 'Display this help message'],
  ['/ping', 'Check if the bot is alive'],
  ['/status', 'Show monitoring status'],
  ['/groups', 'List all tracked groups'],
  ['/group <group_id>', 'Show detailed info about one group'],
  ['/stats', 'Show overall statistics'],
  ['/broadcast <message>', 'Send a message to every active group'],
  ['/removegroup <group_id>', 'Remove a group from the database'],
  ['/whitelist <group_id> [on|off]', 'Whitelist a group'],
  ['/blacklist <group_id> [on|off]', 'Blacklist a group (bot auto-leaves on rejoin)'],
  ['/exportcsv', 'Export all groups as a CSV file'],
  ['/exportexcel', 'Export all groups as an Excel file'],
];

function formatCommandList(commands) {
  return commands.map(([cmd, desc]) => `${cmd} - ${desc}`).join('\n');
}

// /help itself is public (anyone can call it), but its content depends on
// who's asking: only the admin gets the actual command list.
async function helpCommand(ctx) {
  const isAdmin = ctx.from?.id === config.adminId;

  if (!isAdmin) {
    await ctx.reply(
      '🤖 This bot privately monitors Telegram groups for its owner.\n\nThe only thing you can do here is use /start to add it to your own group.',
    );
    return;
  }

  const sections = ['🤖 <b>Group Monitor Bot - Commands</b>', '', formatCommandList(ADMIN_COMMANDS)];
  await ctx.reply(sections.join('\n'), { parse_mode: 'HTML' });
}

module.exports = helpCommand;
