const statsService = require('../services/statsService');
const logger = require('../utils/logger');

async function getStats(req, res) {
  try {
    const stats = await statsService.getStats();
    res.json(stats);
  } catch (error) {
    logger.error('GET /stats failed', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getStats };
