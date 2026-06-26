const express = require('express');
const requestLogger = require('./middlewares/requestLogger');
const routes = require('./routes');
const logger = require('./utils/logger');

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  app.use('/', routes);

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Express error-handling middleware (4 args) must come last.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    logger.error('Unhandled Express error', { error: err.message, stack: err.stack });
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = createApp;
