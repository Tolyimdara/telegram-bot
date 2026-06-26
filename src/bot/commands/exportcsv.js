const exportService = require('../../services/exportService');

async function exportCsvCommand(ctx) {
  const csv = await exportService.exportGroupsAsCsv();

  await ctx.replyWithDocument({
    source: Buffer.from(csv, 'utf-8'),
    filename: `groups-${new Date().toISOString().slice(0, 10)}.csv`,
  });
}

module.exports = exportCsvCommand;
