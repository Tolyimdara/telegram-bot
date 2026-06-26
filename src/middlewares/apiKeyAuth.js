const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Express middleware protecting the dashboard API. Requires header:
 *   x-api-key: <API_KEY>
 */
function apiKeyAuth(req, res, next) {
  const providedKey = req.header('x-api-key');

  if (!providedKey || providedKey !== config.apiKey) {
    logger.warn(`Rejected dashboard API request from ${req.ip} (invalid or missing x-api-key)`);
    return res.status(401).json({ error: 'Unauthorized: missing or invalid API key' });
  }

  return next();
}

module.exports = apiKeyAuth;
