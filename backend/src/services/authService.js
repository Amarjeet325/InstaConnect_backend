const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const signAccessToken = (userId) =>
  jwt.sign({ id: String(userId), type: 'access' }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn
  });

const issueRefreshToken = async (userId, meta = {}) => {
  const jti = crypto.randomUUID();
  const refreshToken = jwt.sign(
    { id: String(userId), jti, type: 'refresh' },
    env.jwt.refreshSecret,
    { expiresIn: env.jwt.refreshExpiresIn }
  );

  const decoded = jwt.decode(refreshToken);
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    expiresAt,
    createdByIp: meta.ip || '',
    userAgent: meta.userAgent || ''
  });

  return refreshToken;
};

const sanitizeUserPayload = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  bio: user.bio,
  avatar: user.avatar
});

const signup = async ({ username, email, password, bio = '', avatar = '' }, meta = {}) => {
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    throw new AppError('User with this email or username already exists', 409);
  }

  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    username,
    email,
    password: hashedPassword,
    bio,
    avatar
  });

  const accessToken = signAccessToken(user._id);
  const refreshToken = await issueRefreshToken(user._id, meta);

  return {
    user: sanitizeUserPayload(user),
    accessToken,
    refreshToken
  };
};

const login = async ({ email, password }, meta = {}) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const accessToken = signAccessToken(user._id);
  const refreshToken = await issueRefreshToken(user._id, meta);

  return {
    user: sanitizeUserPayload(user),
    accessToken,
    refreshToken
  };
};

const refresh = async (rawRefreshToken, meta = {}) => {
  if (!rawRefreshToken) {
    throw new AppError('Refresh token is required', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(rawRefreshToken, env.jwt.refreshSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Refresh token has expired', 401);
    }
    throw new AppError('Invalid refresh token', 401);
  }

  if (decoded.type !== 'refresh') {
    throw new AppError('Invalid token type', 401);
  }

  const tokenHash = hashToken(rawRefreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken) {
    throw new AppError('Refresh token not recognized', 401);
  }

  // Detect refresh token reuse: revoke entire token family for this user
  if (storedToken.revokedAt) {
    await RefreshToken.updateMany(
      { user: storedToken.user, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    throw new AppError('Refresh token reuse detected. Please log in again', 401);
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new AppError('Refresh token has expired', 401);
  }

  const user = await User.findById(storedToken.user);
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  const newAccessToken = signAccessToken(user._id);
  const newRefreshToken = await issueRefreshToken(user._id, meta);

  storedToken.revokedAt = new Date();
  storedToken.replacedByTokenHash = hashToken(newRefreshToken);
  await storedToken.save();

  return {
    user: sanitizeUserPayload(user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken
  };
};

const logout = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshToken.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 401);
  }

  const salt = await bcrypt.genSalt(12);
  user.password = await bcrypt.hash(newPassword, salt);
  user.passwordChangedAt = new Date();
  await user.save();

  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    return null;
  }

  const rawResetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordTokenHash = hashToken(rawResetToken);
  user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await user.save();

  return rawResetToken;
};

const resetPassword = async (rawResetToken, newPassword) => {
  const tokenHash = hashToken(rawResetToken);
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() }
  }).select('+password +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired', 400);
  }

  const salt = await bcrypt.genSalt(12);
  user.password = await bcrypt.hash(newPassword, salt);
  user.passwordChangedAt = new Date();
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

module.exports = {
  signup,
  login,
  refresh,
  logout,
  changePassword,
  forgotPassword,
  resetPassword
};
