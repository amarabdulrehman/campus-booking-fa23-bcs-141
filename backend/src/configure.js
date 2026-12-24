const express = require('express');
const { correlation } = require('./middleware/correlation');
const { notFound, errorHandler } = require('./middleware/errors');
const db = require('./db');

/** Adds the middleware and routes to an Express app. */
function configure(app) {
  app.disable('x-powered-by');
  app.use(correlation);
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', database: 'up' });
    } catch {
      res.status(503).json({ status: 'error', database: 'down' });
    }
  });

  app.use('/api/v1/auth', require('./routes/auth'));
  app.use('/api/v1/resources', require('./routes/resources'));
  app.use('/api/v1/bookings', require('./routes/bookings'));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { configure };
