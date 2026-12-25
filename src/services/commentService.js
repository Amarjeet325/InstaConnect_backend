const Comment = require('../models/Comment');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const { withTransaction } = require('../utils/transaction');
const { parseOffsetPagination } = require('../utils/pagination');
const cacheService = require('./cacheService');

const createComment = async (postId, authorId, text) => {
  const comment = await withTransaction(async (session) => {
    const postExists = await Post.exists({ _id: postId }).session(session);
    if (!postExists) {
      throw new AppError('Post not found', 404);
    }

    const [created] = await Comment.create(
      [{ post: postId, author: authorId, text }],
      { session }
    );

    await Post.updateOne(
      { _id: postId },
      { $push: { comments: created._id }, $inc: { commentsCount: 1 } },
      { session }
    );

    return created;
  });

  await comment.populate('author', 'username avatar');
  await cacheService.del(`post:${postId}`);
  return comment;
};

const getPostComments = async (postId, query) => {
  const postExists = await Post.exists({ _id: postId });
  if (!postExists) {
    throw new AppError('Post not found', 404);
  }

  const { page, limit, skip } = parseOffsetPagination(query);

  const [comments, total] = await Promise.all([
    Comment.find({ post: postId })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Comment.countDocuments({ post: postId })
  ]);

  return {
    comments,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

const updateComment = async (commentId, userId, text) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  if (!comment.author.equals(userId)) {
    throw new AppError('Not authorized to update this comment', 403);
  }

  comment.text = text;
  await comment.save();
  await comment.populate('author', 'username avatar');

  return comment;
};

const deleteComment = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  if (!comment.author.equals(userId)) {
    throw new AppError('Not authorized to delete this comment', 403);
  }

  await withTransaction(async (session) => {
    await Post.updateOne(
      { _id: comment.post },
      { $pull: { comments: comment._id }, $inc: { commentsCount: -1 } },
      { session }
    );
    await Comment.deleteOne({ _id: comment._id }, { session });
  });

  await cacheService.del(`post:${comment.post}`);
};

const toggleLikeComment = async (commentId, userId) => {
  const unliked = await Comment.findOneAndUpdate(
    { _id: commentId, likes: userId },
    { $pull: { likes: userId } },
    { new: true }
  );

  if (unliked) {
    return { liked: false, likesCount: unliked.likes.length };
  }

  const liked = await Comment.findOneAndUpdate(
    { _id: commentId, likes: { $ne: userId } },
    { $addToSet: { likes: userId } },
    { new: true }
  );

  if (liked) {
    return { liked: true, likesCount: liked.likes.length };
  }

  throw new AppError('Comment not found', 404);
};

module.exports = {
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
  toggleLikeComment
};
