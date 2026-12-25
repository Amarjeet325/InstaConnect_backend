const commentService = require('../services/commentService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.createComment = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(
    req.params.postId,
    req.user._id,
    req.body.text
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Comment added successfully',
    data: { comment }
  });
});

exports.getPostComments = asyncHandler(async (req, res) => {
  const { comments, meta } = await commentService.getPostComments(req.params.postId, req.query);
  return sendSuccess(res, {
    message: 'Comments retrieved',
    data: { comments },
    meta
  });
});

exports.updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(req.params.id, req.user._id, req.body.text);
  return sendSuccess(res, {
    message: 'Comment updated successfully',
    data: { comment }
  });
});

exports.deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user._id);
  return sendSuccess(res, {
    message: 'Comment deleted successfully'
  });
});

exports.likeComment = asyncHandler(async (req, res) => {
  const result = await commentService.toggleLikeComment(req.params.id, req.user._id);
  return sendSuccess(res, {
    message: result.liked ? 'Comment liked' : 'Comment unliked',
    data: result
  });
});
