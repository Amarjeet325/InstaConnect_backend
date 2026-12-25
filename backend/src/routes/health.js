const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Liveness probe
 *     responses:
 *       200:
 *         description: Service is alive
 */
router.get('/health', healthController.liveness);

/**
 * @openapi
 * /ready:
 *   get:
 *     tags: [Health]
 *     summary: Readiness probe (MongoDB and Redis status)
 *     responses:
 *       200:
 *         description: Service is ready
 *       503:
 *         description: Service is not ready
 */
router.get('/ready', healthController.readiness);

module.exports = router;
