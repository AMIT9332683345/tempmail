const mongoose = require('mongoose');

const READY_STATE_MAP = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * GET /api/health
 * Health check endpoint for Render/uptime monitoring.
 */
function getHealth(req, res) {
  const dbReadyState = mongoose.connection.readyState;
  const isHealthy = dbReadyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: READY_STATE_MAP[dbReadyState] || 'unknown',
  });
}

module.exports = { getHealth };
