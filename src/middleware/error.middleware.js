const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

const errorHandler = (error, req, res, next) => {
  let normalizedError = error;

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    normalizedError = new AppError(400, 'Malformed JSON request body');
  }

  if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
    normalizedError = new AppError(401, 'Invalid or expired token');
  }

  if (error.name === 'UniqueConstraintError' && Array.isArray(error.errors)) {
    normalizedError = new AppError(
      409,
      'Resource already exists',
      error.errors.map((entry) => ({
        field: entry.path,
        message: entry.message,
      }))
    );
  }

  if (error.name === 'ValidationError' && Array.isArray(error.errors)) {
    normalizedError = new AppError(
      422,
      'Database validation failed',
      error.errors.map((entry) => ({
        field: entry.path,
        message: entry.message,
      }))
    );
  }

  const statusCode = normalizedError.statusCode || 500;

  const responseBody = {
    success: false,
    message: normalizedError.message || 'Internal server error',
  };

  if (normalizedError.details) {
    responseBody.details = normalizedError.details;
  }

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    responseBody.stack = normalizedError.stack;
  }

  res.status(statusCode).json(responseBody);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
