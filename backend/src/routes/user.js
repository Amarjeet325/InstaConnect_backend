const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { objectIdParam, paginationQuery } = require('../validators/commonValidation');
const { updateProfileSchema, searchUsersQuerySchema } = require('../validators/userValidation');

/**
 * @openapi
 * /v1/user/search:
 *   get:
 *     tags: [Users]
 *     summary: Search users by username
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Matching users retrieved
 */
router.get('/search', validate(searchUsersQuerySchema, 'query'), userController.searchUsers);

/**
 * @openapi
 * /v1/user/me:
 *   patch:
 *     tags: [Users]
 *     summary: Update authenticated user's profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileInput'
 *     responses:
 *       200:
 *         description: Profile updated
 *       401:
 *         description: Unauthorized
 */
router.patch('/me', auth, validate(updateProfileSchema), userController.updateProfile);

/**
 * @openapi
 * /v1/user/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get public user profile and stats
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       404:
 *         description: User not found
 */
router.get('/:id', validate(objectIdParam('id'), 'params'), userController.getProfile);

/**
 * @openapi
 * /v1/user/{id}/follow:
 *   post:
 *     tags: [Users]
 *     summary: Follow a user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Now following user
 */
router.post('/:id/follow', auth, validate(objectIdParam('id'), 'params'), userController.follow);

/**
 * @openapi
 * /v1/user/{id}/unfollow:
 *   post:
 *     tags: [Users]
 *     summary: Unfollow a user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Unfollowed user
 */
router.post('/:id/unfollow', auth, validate(objectIdParam('id'), 'params'), userController.unfollow);

/**
 * @openapi
 * /v1/user/{id}/followers:
 *   get:
 *     tags: [Users]
 *     summary: Get paginated followers of a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Followers retrieved
 */
router.get(
  '/:id/followers',
  validate(objectIdParam('id'), 'params'),
  validate(paginationQuery, 'query'),
  userController.getFollowers
);

/**
 * @openapi
 * /v1/user/{id}/following:
 *   get:
 *     tags: [Users]
 *     summary: Get paginated following list of a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Following list retrieved
 */
router.get(
  '/:id/following',
  validate(objectIdParam('id'), 'params'),
  validate(paginationQuery, 'query'),
  userController.getFollowing
);

module.exports = router;
