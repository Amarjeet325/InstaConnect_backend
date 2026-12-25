const Redis = require('ioredis');
const env = require('./env');
const logger = require('./logger');

let redisClient = null;
let redisAvailable = false;

const initRedis = () => {
  if (!env.redisUrl || env.isTest) {
    return null;
  }

  if (redisClient) {
    return redisClient;
  }

  redisClient = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: true,
    lazyConnect: true,
    retryStrategy: (times) => {
      if (times > 3) {
        return null;
      }
      return Math.min(times * 200, 1000);
    }
  });

  redisClient.on('ready', () => {
    redisAvailable = true;
    logger.info('Redis connected and ready');
  });

  redisClient.on('error', (err) => {
    redisAvailable = false;
    logger.warn({ err: err.message }, 'Redis error — falling back gracefully');
  });

  redisClient.on('close', () => {
    redisAvailable = false;
  });

  redisClient.connect().catch((err) => {
    redisAvailable = false;
    logger.warn({ err: err.message }, 'Redis initial connection failed — continuing without cache');
  });

  return redisClient;
};

const getRedisClient = () => (redisAvailable ? redisClient : null);

const isRedisReady = () => Boolean(redisClient && redisAvailable && redisClient.status === 'ready');

const disconnectRedis = async () => {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      redisClient.disconnect();
    } finally {
      redisClient = null;
      redisAvailable = false;
    }
  }
};

module.exports = {
  initRedis,
  getRedisClient,
  isRedisReady,
  disconnectRedis
};
