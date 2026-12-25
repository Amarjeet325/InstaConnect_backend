const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { objectIdParam, paginationQuery } = require('../validators/commonValidation');
const { createCommentSchema, updateCommentSchema } = require('../validators/commentValidation');

/**
 * @openapi
 * /v1/comment/{postId}:
 *   get:
 *     tags: [Comments]
 *     summary: Get paginated comments for a post
 *     parameters:
 *       - in: path
 *         name: postId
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
 *         description: Comments retrieved
 */
router.get(
  '/:postId',
  validate(objectIdParam('postId'), 'params'),
  validate(paginationQuery, 'query'),
  commentController.getPostComments
);

/**
 * @openapi
 * /v1/comment/{postId}:
 *   post:
 *     tags: [Comments]
 *     summary: Add a comment to a post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       201:
 *         description: Comment added
 */
router.post(
  '/:postId',
  auth,
  validate(objectIdParam('postId'), 'params'),
  validate(createCommentSchema),
  commentController.createComment
);

/**
 * @openapi
 * /v1/comment/like/{id}:
 *   post:
 *     tags: [Comments]
 *     summary: Toggle like on a comment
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
 *         description: Comment like toggled
 */
router.post('/like/:id', auth, validate(objectIdParam('id'), 'params'), commentController.likeComment);

/**
 * @openapi
 * /v1/comment/{id}:
 *   put:
 *     tags: [Comments]
 *     summary: Update a comment (owner only)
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
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       200:
 *         description: Comment updated
 */
router.put(
  '/:id',
  auth,
  validate(objectIdParam('id'), 'params'),
  validate(updateCommentSchema),
  commentController.updateComment
);

/**
 * @openapi
 * /v1/comment/{id}:
 *   delete:
 *     tags: [Comments]
 *     summary: Delete a comment (owner only)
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
 *         description: Comment deleted
 */
router.delete('/:id', auth, validate(objectIdParam('id'), 'params'), commentController.deleteComment);

module.exports = router;
