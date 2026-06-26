const logger = require('../utils/logger');

/**
 * Express middleware that logs every dashboard API request with method,
 * path, status code, response time and caller IP.
 */
function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    logger.info('HTTP request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs,
      ip: req.ip,
    });
  });

  next();
}

module.exports = requestLogger;
