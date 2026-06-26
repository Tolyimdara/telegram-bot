const ExcelJS = require('exceljs');

const COLUMNS = [
  { header: 'Group ID', key: 'groupId', width: 20 },
  { header: 'Group Title', key: 'groupTitle', width: 30 },
  { header: 'Username', key: 'groupUsername', width: 20 },
  { header: 'Type', key: 'groupType', width: 14 },
  { header: 'Member Count', key: 'memberCount', width: 14 },
  { header: 'Added By', key: 'addedByUsername', width: 20 },
  { header: 'Added At', key: 'addedAt', width: 22 },
  { header: 'Active', key: 'isActive', width: 10 },
  { header: 'Whitelisted', key: 'isWhitelisted', width: 12 },
  { header: 'Blacklisted', key: 'isBlacklisted', width: 12 },
];

function toRow(group) {
  return {
    groupId: group.groupId.toString(),
    groupTitle: group.groupTitle,
    groupUsername: group.groupUsername || '',
    groupType: group.groupType,
    memberCount: group.memberCount ?? '',
    addedByUsername: group.addedByUsername || '',
    addedAt: group.addedAt.toISOString(),
    isActive: group.isActive ? 'yes' : 'no',
    isWhitelisted: group.isWhitelisted ? 'yes' : 'no',
    isBlacklisted: group.isBlacklisted ? 'yes' : 'no',
  };
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function groupsToCsv(groups) {
  const header = COLUMNS.map((c) => c.header).join(',');
  const rows = groups.map((group) => {
    const row = toRow(group);
    return COLUMNS.map((c) => csvEscape(row[c.key])).join(',');
  });
  return [header, ...rows].join('\n');
}

async function groupsToExcelBuffer(groups) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Group Monitor Bot';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Groups');
  sheet.columns = COLUMNS;
  sheet.getRow(1).font = { bold: true };

  groups.forEach((group) => sheet.addRow(toRow(group)));

  return workbook.xlsx.writeBuffer();
}

module.exports = { groupsToCsv, groupsToExcelBuffer };
