const AppError = require('../utils/AppError');
const logger = require('../config/logger');
const env = require('../config/env');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (error.name === 'CastError') {
    error = new AppError(`Invalid ${error.path}: ${error.value}`, 400);
  } else if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'field';
    error = new AppError(`Duplicate value for ${field}`, 409);
  } else if (error.name === 'ValidationError') {
    const details = Object.values(error.errors || {}).map((e) => e.message);
    error = new AppError(details.join(', ') || 'Validation error', 400, details);
  } else if (error.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token', 401);
  } else if (error.name === 'TokenExpiredError') {
    error = new AppError('Token has expired', 401);
  } else if (error.name === 'MulterError') {
    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    error = new AppError(error.message, statusCode);
  }

  const statusCode = error.statusCode || 500;
  const isOperational = Boolean(error.isOperational);

  if (statusCode >= 500 || !isOperational) {
    logger.error({ err: error, requestId: req.id, path: req.originalUrl }, 'Unhandled server error');
  } else {
    logger.warn({ requestId: req.id, statusCode, message: error.message }, 'Operational error');
  }

  const response = {
    success: false,
    message: isOperational ? error.message : 'Internal server error',
    ...(error.details ? { details: error.details } : {}),
    ...(!env.isProd && !isOperational ? { stack: error.stack } : {})
  };

  return res.status(statusCode).json(response);
};

module.exports = { notFoundHandler, errorHandler };
