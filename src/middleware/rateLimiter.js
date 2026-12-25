const { rateLimit } = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { getRedisClient } = require('../config/redis');
const env = require('../config/env');

const createLimiter = ({ windowMs = env.rateLimit.windowMs, max = env.rateLimit.max, prefix = 'rl:api:' } = {}) => {
  const client = getRedisClient();

  const options = {
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests, please try again later'
    }
  };

  if (client) {
    options.store = new RedisStore({
      prefix,
      sendCommand: (...args) => client.call(...args)
    });
  }

  return rateLimit(options);
};

const apiLimiter = () => createLimiter({ prefix: 'rl:api:' });

const authLimiter = () =>
  createLimiter({
    windowMs: 15 * 60 * 1000,
    max: env.isTest ? 1000 : 20,
    prefix: 'rl:auth:'
  });

module.exports = { createLimiter, apiLimiter, authLimiter };
