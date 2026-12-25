const crypto = require('crypto');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const CSRF_COOKIE_NAME = 'csrfToken';
const CSRF_HEADER_NAME = 'x-csrf-token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const generateCsrfToken = () => crypto.randomBytes(24).toString('hex');

const setCsrfCookie = (res, token = generateCsrfToken()) => {
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: env.isProd,
    sameSite: env.cookie.sameSite,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7
  });
  return token;
};

/**
 * Protects cookie-authenticated state-changing requests against CSRF.
 * Requests authenticated via Authorization: Bearer <token> are exempt.
 * For cookie-authenticated requests (e.g. refresh/logout/session cookies),
 * verifies Origin/Referer (when present) and double-submit CSRF token.
 */
const csrfProtection = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  const hasRefreshCookie = Boolean(req.cookies?.[env.cookie.name]);
  if (!hasRefreshCookie) {
    return next();
  }

  const origin = req.header('Origin');
  if (origin && env.corsOrigins.length > 0 && !env.corsOrigins.includes(origin)) {
    return next(new AppError('CSRF validation failed: untrusted origin', 403));
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.header(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError('CSRF token missing or invalid', 403));
  }

  return next();
};

module.exports = {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  generateCsrfToken,
  setCsrfCookie,
  csrfProtection
};
