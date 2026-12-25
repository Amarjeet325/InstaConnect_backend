const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../middleware/multer');
const uploadController = require('../controllers/uploadController');

/**
 * @openapi
 * /v1/upload:
 *   post:
 *     tags: [Uploads]
 *     summary: Upload an image or video file to Cloudinary
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *       400:
 *         description: Invalid file or missing file
 *       401:
 *         description: Unauthorized
 *       413:
 *         description: File too large
 */
router.post('/', auth, upload.single('file'), uploadController.uploadFile);

/**
 * @openapi
 * /v1/upload/{publicId}:
 *   delete:
 *     tags: [Uploads]
 *     summary: Delete an uploaded media asset from Cloudinary
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: resourceType
 *         schema:
 *           type: string
 *           enum: [image, video]
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       401:
 *         description: Unauthorized
 */
router.delete('/:publicId', auth, uploadController.deleteFile);

module.exports = router;
