const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

exports.getProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.params.id);
  return sendSuccess(res, {
    message: 'User profile retrieved',
    data: { user: profile }
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user }
  });
});

exports.searchUsers = asyncHandler(async (req, res) => {
  const { users, meta } = await userService.searchUsers(req.query);
  return sendSuccess(res, {
    message: 'Users retrieved',
    data: { users },
    meta
  });
});

exports.follow = asyncHandler(async (req, res) => {
  await userService.followUser(req.user._id, req.params.id);
  return sendSuccess(res, {
    message: 'Now following user',
    data: { target: req.params.id }
  });
});

exports.unfollow = asyncHandler(async (req, res) => {
  await userService.unfollowUser(req.user._id, req.params.id);
  return sendSuccess(res, {
    message: 'Unfollowed user',
    data: { target: req.params.id }
  });
});

exports.getFollowers = asyncHandler(async (req, res) => {
  const { users, meta } = await userService.getFollowList(req.params.id, 'followers', req.query);
  return sendSuccess(res, {
    message: 'Followers retrieved',
    data: { followers: users },
    meta
  });
});

exports.getFollowing = asyncHandler(async (req, res) => {
  const { users, meta } = await userService.getFollowList(req.params.id, 'following', req.query);
  return sendSuccess(res, {
    message: 'Following list retrieved',
    data: { following: users },
    meta
  });
});
