const { env } = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'NotFound',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

function errorHandler(err, req, res, _next) {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error('[server-error]', err);
  }

  res.status(status).json({
    error: err.name || 'ServerError',
    message:
      status >= 500 && env.nodeEnv === 'production'
        ? 'An unexpected internal error occurred.'
        : err.message || 'An error occurred.',
  });
}

module.exports = { notFoundHandler, errorHandler };
