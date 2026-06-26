const cron = require('node-cron');
const config = require('../config/env');
const logger = require('../utils/logger');
const notifyAdminService = require('./notifyAdminService');

let dailySummaryTask = null;

/**
 * Registers all cron-based scheduled reports. Currently just the daily
 * admin summary, but additional jobs can be added the same way without
 * touching server.js.
 */
function startScheduledJobs(telegram) {
  if (!config.enableDailySummary) {
    logger.info('Daily summary job disabled via ENABLE_DAILY_SUMMARY=false');
    return;
  }

  if (!cron.validate(config.dailySummaryCron)) {
    logger.error(`Invalid DAILY_SUMMARY_CRON expression: "${config.dailySummaryCron}" - daily summary job not started`);
    return;
  }

  dailySummaryTask = cron.schedule(config.dailySummaryCron, async () => {
    try {
      await notifyAdminService.sendDailySummary(telegram);
    } catch (error) {
      logger.error('Daily summary job failed', { error: error.message });
    }
  });

  logger.info(`Daily summary job scheduled with cron "${config.dailySummaryCron}"`);
}

function stopScheduledJobs() {
  dailySummaryTask?.stop();
}

module.exports = { startScheduledJobs, stopScheduledJobs };
