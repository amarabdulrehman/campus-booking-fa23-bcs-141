const pino = require('pino');
const { AsyncLocalStorage } = require('node:async_hooks');

// Holds the correlation id of the request being served, so any log call can read it.
const requestContext = new AsyncLocalStorage();

const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
  base: { service: 'booking-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ['password', '*.password', 'accessToken', '*.accessToken', 'authorization', '*.authorization'],
  // A copy, because pino merges each line's own fields into the object returned here.
  mixin: () => ({ ...requestContext.getStore() }),
});

module.exports = { logger, requestContext };
