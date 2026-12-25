const postService = require('../services/postService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.createPost = asyncHandler(async (req, res) => {
  const post = await postService.createPost(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Post created successfully',
    data: { post }
  });
});

exports.getFeed = asyncHandler(async (req, res) => {
  const { posts, meta } = await postService.getFeed(req.user._id, req.query);
  return sendSuccess(res, {
    message: 'Feed retrieved',
    data: { posts },
    meta
  });
});

exports.getUserPosts = asyncHandler(async (req, res) => {
  const { posts, meta } = await postService.getUserPosts(req.params.userId, req.query);
  return sendSuccess(res, {
    message: 'User posts retrieved',
    data: { posts },
    meta
  });
});

exports.getPostById = asyncHandler(async (req, res) => {
  const post = await postService.getPostById(req.params.id);
  return sendSuccess(res, {
    message: 'Post retrieved',
    data: { post }
  });
});

exports.updatePost = asyncHandler(async (req, res) => {
  const post = await postService.updatePost(req.params.id, req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Post updated successfully',
    data: { post }
  });
});

exports.deletePost = asyncHandler(async (req, res) => {
  await postService.deletePost(req.params.id, req.user._id);
  return sendSuccess(res, {
    message: 'Post deleted successfully'
  });
});

exports.likePost = asyncHandler(async (req, res) => {
  const result = await postService.toggleLikePost(req.params.id, req.user._id);
  return sendSuccess(res, {
    message: result.liked ? 'Post liked' : 'Post unliked',
    data: result
  });
});
