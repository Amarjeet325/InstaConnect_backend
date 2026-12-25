const redisConfig = require('../config/redis');
const logger = require('../config/logger');

const DEFAULT_TTL_SECONDS = 60;

const get = async (key) => {
  const client = redisConfig.getRedisClient();
  if (!client) return null;

  try {
    const raw = await client.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    logger.warn({ key, err: err.message }, 'Redis cache get failed');
    return null;
  }
};

const set = async (key, value, ttlSeconds = DEFAULT_TTL_SECONDS) => {
  const client = redisConfig.getRedisClient();
  if (!client) return false;

  try {
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch (err) {
    logger.warn({ key, err: err.message }, 'Redis cache set failed');
    return false;
  }
};

const del = async (...keys) => {
  const client = redisConfig.getRedisClient();
  if (!client || keys.length === 0) return false;

  try {
    await client.del(...keys);
    return true;
  } catch (err) {
    logger.warn({ keys, err: err.message }, 'Redis cache del failed');
    return false;
  }
};

const delByPrefix = async (prefix) => {
  const client = redisConfig.getRedisClient();
  if (!client) return false;

  try {
    let cursor = '0';
    do {
      const [nextCursor, keys] = await client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } while (cursor !== '0');
    return true;
  } catch (err) {
    logger.warn({ prefix, err: err.message }, 'Redis cache prefix invalidation failed');
    return false;
  }
};

module.exports = { get, set, del, delByPrefix };
