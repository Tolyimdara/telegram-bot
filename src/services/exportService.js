const groupService = require('./groupService');
const { groupsToCsv, groupsToExcelBuffer } = require('../utils/exporters');

async function exportGroupsAsCsv() {
  const groups = await groupService.listGroups({ limit: 10000 });
  return groupsToCsv(groups);
}

async function exportGroupsAsExcel() {
  const groups = await groupService.listGroups({ limit: 10000 });
  return groupsToExcelBuffer(groups);
}

module.exports = { exportGroupsAsCsv, exportGroupsAsExcel };
