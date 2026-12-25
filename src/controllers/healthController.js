const { isDbConnected } = require('../config/db');
const { isRedisReady } = require('../config/redis');
const env = require('../config/env');

exports.liveness = (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
};

exports.readiness = (req, res) => {
  const dbReady = isDbConnected();
  const redisConfigured = Boolean(env.redisUrl && !env.isTest);
  const redisReady = redisConfigured ? isRedisReady() : true;

  const isReady = dbReady;
  const statusCode = isReady ? 200 : 503;

  res.status(statusCode).json({
    success: isReady,
    status: isReady ? 'ready' : 'not_ready',
    checks: {
      mongodb: dbReady ? 'connected' : 'disconnected',
      redis: redisConfigured ? (redisReady ? 'connected' : 'degraded') : 'not_configured'
    }
  });
};
