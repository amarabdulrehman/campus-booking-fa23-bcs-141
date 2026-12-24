class ApiError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

module.exports = {
  ApiError,
  unauthorized: (code, message) => new ApiError(401, code, message),
  forbidden: (message) => new ApiError(403, 'FORBIDDEN', message),
  notFound: (message) => new ApiError(404, 'NOT_FOUND', message),
  conflict: (code, message) => new ApiError(409, code, message),
  invalid: (details) => new ApiError(422, 'VALIDATION_FAILED', details.map((d) => d.message).join('. '), details),
};
