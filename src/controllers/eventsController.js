const eventLogService = require('../services/eventLogService');
const { isValidGroupId } = require('../utils/validators');
const logger = require('../utils/logger');

async function listEvents(req, res) {
  const { groupId } = req.query;

  if (groupId && !isValidGroupId(groupId)) {
    return res.status(400).json({ error: 'Invalid groupId query parameter' });
  }

  try {
    const limit = Math.min(Number(req.query.limit) || 100, 1000);
    const events = await eventLogService.listEvents({ groupId, limit });
    res.json({ count: events.length, events });
  } catch (error) {
    logger.error('GET /events failed', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { listEvents };
