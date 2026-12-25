const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { objectIdParam, paginationQuery, feedQuery } = require('../validators/commonValidation');
const { createPostSchema, updatePostSchema } = require('../validators/postValidation');

/**
 * @openapi
 * /v1/post/feed:
 *   get:
 *     tags: [Posts]
 *     summary: Get personalized feed with cursor-based pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [latest, popular]
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Feed retrieved
 *       401:
 *         description: Unauthorized
 */
router.get('/feed', auth, validate(feedQuery, 'query'), postController.getFeed);

/**
 * @openapi
 * /v1/post/user/{userId}:
 *   get:
 *     tags: [Posts]
 *     summary: Get paginated posts by a specific user
 *     parameters:
 *       - in: path
 *         name: userId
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
 *         description: User posts retrieved
 */
router.get(
  '/user/:userId',
  validate(objectIdParam('userId'), 'params'),
  validate(paginationQuery, 'query'),
  postController.getUserPosts
);

/**
 * @openapi
 * /v1/post:
 *   post:
 *     tags: [Posts]
 *     summary: Create a new post
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePostInput'
 *     responses:
 *       201:
 *         description: Post created
 */
router.post('/', auth, validate(createPostSchema), postController.createPost);

/**
 * @openapi
 * /v1/post/{id}:
 *   get:
 *     tags: [Posts]
 *     summary: Get a single post by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Post retrieved
 *       404:
 *         description: Post not found
 */
router.get('/:id', validate(objectIdParam('id'), 'params'), postController.getPostById);

/**
 * @openapi
 * /v1/post/{id}:
 *   put:
 *     tags: [Posts]
 *     summary: Update a post (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdatePostInput'
 *     responses:
 *       200:
 *         description: Post updated
 *       403:
 *         description: Forbidden
 */
router.put(
  '/:id',
  auth,
  validate(objectIdParam('id'), 'params'),
  validate(updatePostSchema),
  postController.updatePost
);

/**
 * @openapi
 * /v1/post/{id}:
 *   delete:
 *     tags: [Posts]
 *     summary: Delete a post and cascade delete its comments (owner only)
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
 *         description: Post deleted
 *       403:
 *         description: Forbidden
 */
router.delete('/:id', auth, validate(objectIdParam('id'), 'params'), postController.deletePost);

/**
 * @openapi
 * /v1/post/{id}/like:
 *   post:
 *     tags: [Posts]
 *     summary: Toggle like on a post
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
 *         description: Post like toggled
 */
router.post('/:id/like', auth, validate(objectIdParam('id'), 'params'), postController.likePost);

module.exports = router;
