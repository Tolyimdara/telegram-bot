const config = require('../config/env');
const logger = require('../utils/logger');
const { formatGroupAddedNotification, formatGroupRemovedNotification, formatDate } = require('../utils/formatters');
const statsService = require('./statsService');

async function notifyGroupAdded(telegram, group) {
  try {
    await telegram.sendMessage(config.adminId, formatGroupAddedNotification(group), { parse_mode: 'HTML' });
  } catch (error) {
    logger.error('Failed to notify admin of new group', { error: error.message });
  }
}

async function notifyGroupRemoved(telegram, group) {
  try {
    await telegram.sendMessage(config.adminId, formatGroupRemovedNotification(group), { parse_mode: 'HTML' });
  } catch (error) {
    logger.error('Failed to notify admin of group removal', { error: error.message });
  }
}

async function notifyAdmin(telegram, message) {
  try {
    await telegram.sendMessage(config.adminId, message, { parse_mode: 'HTML' });
  } catch (error) {
    logger.error('Failed to send admin notification', { error: error.message });
  }
}

async function sendDailySummary(telegram) {
  const stats = await statsService.getStats();
  const message = [
    '📊 <b>Daily Summary</b>',
    '',
    `<b>Date:</b> ${formatDate(new Date())}`,
    '',
    `<b>Total Groups:</b> ${stats.totalGroups}`,
    `<b>Active Groups:</b> ${stats.activeGroups}`,
    `<b>Inactive Groups:</b> ${stats.inactiveGroups}`,
    `<b>Total Users:</b> ${stats.totalUsers}`,
    `<b>Total Events:</b> ${stats.totalEvents}`,
  ].join('\n');

  await notifyAdmin(telegram, message);
  logger.info('Daily summary sent to admin');
}

module.exports = { notifyGroupAdded, notifyGroupRemoved, notifyAdmin, sendDailySummary };
