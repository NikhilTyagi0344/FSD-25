import { env } from '../config/env.js';

export function notFoundApiHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} does not exist.`,
  });
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details || null;

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    message = errors.join(' ') || 'Validation failed.';
  }

  // Mongoose invalid ObjectId cast error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
  }

  // MongoDB duplicate unique key error
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (fields.includes('rollNumber')) {
      message = 'A student with this roll number is already registered.';
    } else if (fields.includes('student') && fields.includes('opportunity')) {
      message = 'You have already applied for this opportunity.';
    } else {
      message = `Duplicate value detected for ${fields.join(', ') || 'a unique field'}.`;
    }
  }

  // Multer upload limit or parsing errors
  if (err.name === 'MulterError') {
    statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Resume exceeds maximum allowed size of ${env.MAX_RESUME_SIZE_MB} MB.`
        : err.message;
  }

  // JWT expiration / invalid token
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication session.';
  }

  if (!env.isTest && statusCode >= 500) {
    console.error('[InternTrack Error]', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (details) {
    payload.details = details;
  }

  if (!env.isProduction && statusCode >= 500 && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}
