const exportService = require('../../services/exportService');

async function exportExcelCommand(ctx) {
  const buffer = await exportService.exportGroupsAsExcel();

  await ctx.replyWithDocument({
    source: Buffer.from(buffer),
    filename: `groups-${new Date().toISOString().slice(0, 10)}.xlsx`,
  });
}

module.exports = exportExcelCommand;
