const dotenv = require('dotenv');
const Joi = require('joi');

dotenv.config({ quiet: true });

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().integer().min(1).max(65535).default(3000),
  MONGO_URI: Joi.string().trim().when('NODE_ENV', {
    is: 'test',
    then: Joi.optional(),
    otherwise: Joi.required()
  }),
  JWT_SECRET: Joi.string().optional(),
  JWT_ACCESS_SECRET: Joi.string().min(16).optional(),
  JWT_REFRESH_SECRET: Joi.string().min(16).optional(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  COOKIE_NAME: Joi.string().trim().default('refreshToken'),
  COOKIE_SAMESITE: Joi.string().valid('strict', 'lax', 'none').default('lax'),
  CORS_ORIGINS: Joi.string().default('http://localhost:5173'),
  CLOUDINARY_CLOUD_NAME: Joi.string().allow('').optional(),
  CLOUDINARY_API_KEY: Joi.string().allow('').optional(),
  CLOUDINARY_API_SECRET: Joi.string().allow('').optional(),
  REDIS_URL: Joi.string().allow('').optional(),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
    .default('info'),
  RATE_LIMIT_WINDOW_MS: Joi.number().integer().min(1000).default(900000),
  RATE_LIMIT_MAX: Joi.number().integer().min(1).default(100)
}).unknown(true);

const { error, value } = envSchema.validate(process.env, { abortEarly: false });
if (error) {
  throw new Error(`Environment validation error: ${error.message}`);
}

const accessSecret = value.JWT_ACCESS_SECRET || value.JWT_SECRET;
const refreshSecret =
  value.JWT_REFRESH_SECRET || (accessSecret ? `${accessSecret}_refresh` : undefined);

if (value.NODE_ENV !== 'test' && (!accessSecret || !refreshSecret)) {
  throw new Error('JWT_ACCESS_SECRET (or JWT_SECRET) and JWT_REFRESH_SECRET must be configured');
}

module.exports = {
  nodeEnv: value.NODE_ENV,
  isProd: value.NODE_ENV === 'production',
  isTest: value.NODE_ENV === 'test',
  port: value.PORT,
  mongoUri: value.MONGO_URI ? value.MONGO_URI.trim() : '',
  jwt: {
    accessSecret: accessSecret || 'test-access-secret-key-min-32-chars!!',
    refreshSecret: refreshSecret || 'test-refresh-secret-key-min-32-chars!',
    accessExpiresIn: value.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: value.JWT_REFRESH_EXPIRES_IN
  },
  cookie: {
    name: value.COOKIE_NAME,
    sameSite: value.COOKIE_SAMESITE
  },
  corsOrigins: value.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  cloudinary: {
    cloudName: value.CLOUDINARY_CLOUD_NAME || '',
    apiKey: value.CLOUDINARY_API_KEY || '',
    apiSecret: value.CLOUDINARY_API_SECRET || ''
  },
  redisUrl: value.REDIS_URL || '',
  logLevel: value.NODE_ENV === 'test' ? 'silent' : value.LOG_LEVEL,
  rateLimit: {
    windowMs: value.RATE_LIMIT_WINDOW_MS,
    max: value.RATE_LIMIT_MAX
  }
};
