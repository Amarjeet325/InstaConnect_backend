const authService = require('../services/authService');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { setCsrfCookie, CSRF_COOKIE_NAME } = require('../middleware/csrf');

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.cookie.sameSite,
  path: '/',
  maxAge: 1000 * 60 * 60 * 24 * 7
});

const getRequestMeta = (req) => ({
  ip: req.ip || '',
  userAgent: req.get('user-agent') || ''
});

const setAuthCookies = (res, refreshToken) => {
  res.cookie(env.cookie.name, refreshToken, getCookieOptions());
  setCsrfCookie(res);
};

exports.signup = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.signup(
    req.body,
    getRequestMeta(req)
  );
  setAuthCookies(res, refreshToken);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User signed up successfully',
    data: { user, accessToken, token: accessToken }
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(
    req.body,
    getRequestMeta(req)
  );
  setAuthCookies(res, refreshToken);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged in successfully',
    data: { user, accessToken, token: accessToken }
  });
});

exports.refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[env.cookie.name] || req.body?.refreshToken;
  const { user, accessToken, refreshToken } = await authService.refresh(
    rawRefreshToken,
    getRequestMeta(req)
  );
  setAuthCookies(res, refreshToken);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Token refreshed successfully',
    data: { user, accessToken, token: accessToken }
  });
});

exports.logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[env.cookie.name] || req.body?.refreshToken;
  await authService.logout(rawRefreshToken);

  res.clearCookie(env.cookie.name, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.cookie.sameSite,
    path: '/'
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: env.isProd,
    sameSite: env.cookie.sameSite,
    path: '/'
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully'
  });
});

exports.me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Current user retrieved',
    data: { user: req.user }
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);

  res.clearCookie(env.cookie.name, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.cookie.sameSite,
    path: '/'
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Password changed successfully. Please log in again'
  });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const rawToken = await authService.forgotPassword(req.body.email);

  const data = !env.isProd && rawToken ? { resetToken: rawToken } : null;

  return sendSuccess(res, {
    statusCode: 200,
    message: 'If an account with that email exists, a password reset token has been generated',
    data
  });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.params.token, req.body.password);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Password reset successfully. You may now log in'
  });
});
