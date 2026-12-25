const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { withTransaction } = require('../utils/transaction');
const { encodeCursor, decodeCursor, parseOffsetPagination } = require('../utils/pagination');
const cacheService = require('./cacheService');

const POST_CACHE_TTL = 60;
const FEED_CACHE_TTL = 30;

const createPost = async (authorId, { caption = '', image = '', mediaPublicId = '' }) => {
  const post = await Post.create({
    author: authorId,
    caption,
    image,
    mediaPublicId
  });

  await post.populate('author', 'username avatar');
  await Promise.all([
    cacheService.del(`user:profile:${authorId}`),
    cacheService.delByPrefix(`feed:${authorId}:`)
  ]);

  return post;
};

const getFeed = async (userId, { cursor, limit = 10, sort = 'latest', author }) => {
  const useCache = !cursor && !author && sort === 'latest';
  const cacheKey = `feed:${userId}:latest:${limit}`;

  if (useCache) {
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;
  }

  const currentUser = await User.findById(userId).select('following').lean();
  if (!currentUser) {
    throw new AppError('User not found', 404);
  }

  const allowedAuthors = [...(currentUser.following || []), userId];
  const filter = author
    ? { author: new mongoose.Types.ObjectId(author) }
    : { author: { $in: allowedAuthors } };

  const decoded = decodeCursor(cursor);
  if (decoded) {
    const cursorId = new mongoose.Types.ObjectId(decoded.id);
    filter.$or = [
      { createdAt: { $lt: decoded.createdAt } },
      { createdAt: decoded.createdAt, _id: { $lt: cursorId } }
    ];
  }

  const sortOrder =
    sort === 'popular' ? { likesCount: -1, createdAt: -1, _id: -1 } : { createdAt: -1, _id: -1 };

  const docs = await Post.find(filter)
    .populate('author', 'username avatar')
    .sort(sortOrder)
    .limit(limit + 1)
    .lean();

  const hasMore = docs.length > limit;
  const posts = hasMore ? docs.slice(0, limit) : docs;
  const nextCursor = hasMore ? encodeCursor(posts[posts.length - 1]) : null;

  const result = {
    posts,
    meta: {
      limit,
      hasMore,
      nextCursor
    }
  };

  if (useCache) {
    await cacheService.set(cacheKey, result, FEED_CACHE_TTL);
  }

  return result;
};

const getUserPosts = async (targetUserId, query) => {
  const userExists = await User.exists({ _id: targetUserId });
  if (!userExists) {
    throw new AppError('User not found', 404);
  }

  const { page, limit, skip } = parseOffsetPagination(query);

  const [posts, total] = await Promise.all([
    Post.find({ author: targetUserId })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Post.countDocuments({ author: targetUserId })
  ]);

  return {
    posts,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

const getPostById = async (postId) => {
  const cacheKey = `post:${postId}`;
  const cached = await cacheService.get(cacheKey);
  if (cached) return cached;

  const post = await Post.findById(postId).populate('author', 'username avatar').lean();
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  await cacheService.set(cacheKey, post, POST_CACHE_TTL);
  return post;
};

const updatePost = async (postId, userId, updates) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (!post.author.equals(userId)) {
    throw new AppError('Not authorized to update this post', 403);
  }

  if (updates.caption !== undefined) post.caption = updates.caption;
  if (updates.image !== undefined) post.image = updates.image;
  if (updates.mediaPublicId !== undefined) post.mediaPublicId = updates.mediaPublicId;

  await post.save();
  await post.populate('author', 'username avatar');
  await cacheService.del(`post:${postId}`);

  return post;
};

const deletePost = async (postId, userId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (!post.author.equals(userId)) {
    throw new AppError('Not authorized to delete this post', 403);
  }

  await withTransaction(async (session) => {
    await Comment.deleteMany({ post: post._id }, { session });
    await Post.deleteOne({ _id: post._id }, { session });
  });

  await Promise.all([
    cacheService.del(`post:${postId}`, `user:profile:${userId}`),
    cacheService.delByPrefix(`feed:${userId}:`)
  ]);
};

const toggleLikePost = async (postId, userId) => {
  // Attempt atomic unlike first
  const unliked = await Post.findOneAndUpdate(
    { _id: postId, likes: userId },
    { $pull: { likes: userId }, $inc: { likesCount: -1 } },
    { new: true }
  );

  if (unliked) {
    await cacheService.del(`post:${postId}`);
    return { liked: false, likesCount: unliked.likesCount };
  }

  // Attempt atomic like
  const liked = await Post.findOneAndUpdate(
    { _id: postId, likes: { $ne: userId } },
    { $addToSet: { likes: userId }, $inc: { likesCount: 1 } },
    { new: true }
  );

  if (liked) {
    await cacheService.del(`post:${postId}`);
    return { liked: true, likesCount: liked.likesCount };
  }

  throw new AppError('Post not found', 404);
};

module.exports = {
  createPost,
  getFeed,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLikePost
};
