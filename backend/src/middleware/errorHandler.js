import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: Object.values(err.errors || {}).map((e) => e.message),
    });
  }

  if (err.name === 'VersionError') {
    return res.status(409).json({
      success: false,
      message: 'This resource changed. Refresh and try again.',
      code: 'CONFLICT',
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A resource with those unique fields already exists',
      code: 'DUPLICATE',
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      code: 'UNAUTHORIZED',
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      message: err.message,
      code: 'UPLOAD_ERROR',
    });
  }

  logger.error({ err, path: req.originalUrl }, 'Unhandled error');
  const expose = process.env.NODE_ENV === 'development';
  return res.status(500).json({
    success: false,
    message: 'An unexpected error occurred',
    code: 'INTERNAL_ERROR',
    ...(expose ? { debug: err.message } : {}),
  });
}
