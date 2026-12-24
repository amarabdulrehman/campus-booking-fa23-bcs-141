const { randomUUID } = require('node:crypto');
const { logger, requestContext } = require('../logger');

// Only plain ids are accepted, so a caller cannot inject text into the logs.
const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

function correlation(req, res, next) {
  const incoming = req.get('x-correlation-id');
  const correlationId = incoming && SAFE_ID.test(incoming) ? incoming : `req-${randomUUID()}`;
  res.set('x-correlation-id', correlationId);

  const startedAt = performance.now();
  requestContext.run({ correlationId }, () => {
    const line = { method: req.method, path: req.originalUrl.split('?')[0] };
    logger.info(line, 'request received');
    res.on('finish', () => {
      logger.info(
        { ...line, status: res.statusCode, durationMs: Math.round(performance.now() - startedAt) },
        'request completed',
      );
    });
    next();
  });
}

module.exports = { correlation };
