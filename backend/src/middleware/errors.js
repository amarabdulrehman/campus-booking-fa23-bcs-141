const { ApiError, notFound: notFoundError } = require('../errors');
const { logger } = require('../logger');

function notFound(req, _res, next) {
  next(notFoundError(`Route ${req.method} ${req.path} does not exist`));
}

// Every failure leaves the API in one shape: { error: { status, code, message, details } }
function errorHandler(err, _req, res, _next) {
  let error = err;
  if (err.type === 'entity.parse.failed') {
    error = new ApiError(400, 'BAD_JSON', 'Request body is not valid JSON');
  } else if (err.type === 'entity.too.large') {
    error = new ApiError(413, 'BODY_TOO_LARGE', 'Request body is too large');
  } else if (!(err instanceof ApiError)) {
    logger.error({ err }, 'unhandled error');
    error = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong');
  }
  const { status, code, message, details } = error;
  res.status(status).json({ error: { status, code, message, details } });
}

module.exports = { notFound, errorHandler };
