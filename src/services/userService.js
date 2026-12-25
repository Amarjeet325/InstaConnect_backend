const User = require('../models/User');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const { withTransaction } = require('../utils/transaction');
const { parseOffsetPagination } = require('../utils/pagination');
const cacheService = require('./cacheService');

const PROFILE_CACHE_TTL = 60;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getProfile = async (userId) => {
  const cacheKey = `user:profile:${userId}`;
  const cached = await cacheService.get(cacheKey);
  if (cached) return cached;

  const [user, postsCount] = await Promise.all([
    User.findById(userId).select('username bio avatar followers following createdAt').lean(),
    Post.countDocuments({ author: userId })
  ]);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const profile = {
    id: user._id,
    username: user.username,
    bio: user.bio,
    avatar: user.avatar,
    createdAt: user.createdAt,
    stats: {
      postsCount,
      followersCount: user.followers?.length || 0,
      followingCount: user.following?.length || 0
    }
  };

  await cacheService.set(cacheKey, profile, PROFILE_CACHE_TTL);
  return profile;
};

const updateProfile = async (userId, updates) => {
  if (updates.username) {
    const existing = await User.findOne({
      username: updates.username.toLowerCase(),
      _id: { $ne: userId }
    });
    if (existing) {
      throw new AppError('Username is already taken', 409);
    }
  }

  const allowedUpdates = {};
  if (updates.username !== undefined) allowedUpdates.username = updates.username;
  if (updates.bio !== undefined) allowedUpdates.bio = updates.bio;
  if (updates.avatar !== undefined) allowedUpdates.avatar = updates.avatar;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError('User not found', 404);
  }

  await cacheService.del(`user:profile:${userId}`);
  return user;
};

const searchUsers = async ({ q, page, limit }) => {
  const pagination = parseOffsetPagination({ page, limit });
  const regex = new RegExp(escapeRegex(q), 'i');
  const filter = { username: regex };

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('username bio avatar createdAt')
      .sort({ username: 1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    User.countDocuments(filter)
  ]);

  return {
    users,
    meta: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit)
    }
  };
};

const followUser = async (meId, targetId) => {
  if (String(meId) === String(targetId)) {
    throw new AppError('Cannot follow yourself', 400);
  }

  await withTransaction(async (session) => {
    const targetExists = await User.exists({ _id: targetId }).session(session);
    if (!targetExists) {
      throw new AppError('Target user not found', 404);
    }

    const targetUpdate = await User.updateOne(
      { _id: targetId, followers: { $ne: meId } },
      { $addToSet: { followers: meId } },
      { session }
    );

    if (targetUpdate.matchedCount === 0) {
      throw new AppError('Already following this user', 400);
    }

    await User.updateOne(
      { _id: meId },
      { $addToSet: { following: targetId } },
      { session }
    );
  });

  await Promise.all([
    cacheService.del(`user:profile:${targetId}`, `user:profile:${meId}`),
    cacheService.delByPrefix(`feed:${meId}:`)
  ]);
};

const unfollowUser = async (meId, targetId) => {
  if (String(meId) === String(targetId)) {
    throw new AppError('Cannot unfollow yourself', 400);
  }

  await withTransaction(async (session) => {
    const targetExists = await User.exists({ _id: targetId }).session(session);
    if (!targetExists) {
      throw new AppError('Target user not found', 404);
    }

    const targetUpdate = await User.updateOne(
      { _id: targetId, followers: meId },
      { $pull: { followers: meId } },
      { session }
    );

    if (targetUpdate.matchedCount === 0) {
      throw new AppError('You are not following this user', 400);
    }

    await User.updateOne(
      { _id: meId },
      { $pull: { following: targetId } },
      { session }
    );
  });

  await Promise.all([
    cacheService.del(`user:profile:${targetId}`, `user:profile:${meId}`),
    cacheService.delByPrefix(`feed:${meId}:`)
  ]);
};

const getFollowList = async (userId, field, query) => {
  const { page, limit, skip } = parseOffsetPagination(query);

  const user = await User.findById(userId)
    .select(field)
    .populate({
      path: field,
      select: 'username bio avatar',
      options: { skip, limit }
    })
    .lean();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Separate count for accurate total
  const countDoc = await User.aggregate([
    { $match: { _id: user._id } },
    { $project: { total: { $size: { $ifNull: [`$${field}`, []] } } } }
  ]);
  const total = countDoc[0]?.total || 0;

  return {
    users: user[field] || [],
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

module.exports = {
  getProfile,
  updateProfile,
  searchUsers,
  followUser,
  unfollowUser,
  getFollowList
};
