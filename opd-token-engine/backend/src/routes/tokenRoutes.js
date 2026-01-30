/**
 * Token Routes
 */

const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const tokenController = require('../controllers/tokenController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

/**
 * POST /api/tokens
 * Create new token
 */
router.post(
  '/',
  authenticateToken,
  authorizeRole('admin', 'reception'),
  [
    body('patientId').isUUID().withMessage('Valid patient ID is required'),
    body('doctorId').isUUID().withMessage('Valid doctor ID is required'),
    body('source').notEmpty().withMessage('Token source is required'),
  ],
  handleValidationErrors,
  tokenController.createToken
);

/**
 * POST /api/tokens/allocate
 * Allocate token to slot
 */
router.post(
  '/allocate',
  authenticateToken,
  authorizeRole('admin', 'reception'),
  [
    body('tokenId').isUUID().withMessage('Valid token ID is required'),
    body('slotId').isUUID().withMessage('Valid slot ID is required'),
  ],
  handleValidationErrors,
  tokenController.allocateToken
);

/**
 * GET /api/tokens/:tokenId
 * Get token by ID
 */
router.get(
  '/:tokenId',
  [param('tokenId').isUUID().withMessage('Valid token ID is required')],
  handleValidationErrors,
  tokenController.getTokenById
);

/**
 * GET /api/tokens/patient/:patientId
 * Get all tokens for a patient
 */
router.get(
  '/patient/:patientId',
  [param('patientId').isUUID().withMessage('Valid patient ID is required')],
  handleValidationErrors,
  tokenController.getPatientTokens
);

/**
 * POST /api/tokens/:tokenId/cancel
 * Cancel token
 */
router.post(
  '/:tokenId/cancel',
  authenticateToken,
  authorizeRole('admin', 'reception'),
  [param('tokenId').isUUID().withMessage('Valid token ID is required')],
  handleValidationErrors,
  tokenController.cancelToken
);

/**
 * POST /api/tokens/:tokenId/no-show
 * Mark token as no-show
 */
router.post(
  '/:tokenId/no-show',
  authenticateToken,
  authorizeRole('admin', 'staff'),
  [param('tokenId').isUUID().withMessage('Valid token ID is required')],
  handleValidationErrors,
  tokenController.markNoShow
);

/**
 * POST /api/tokens/emergency/insert
 * Insert emergency token
 */
router.post(
  '/emergency/insert',
  authenticateToken,
  authorizeRole('admin', 'staff'),
  [
    body('patientName').notEmpty().withMessage('Patient name is required'),
    body('patientPhone').notEmpty().withMessage('Patient phone is required'),
    body('doctorId').isUUID().withMessage('Valid doctor ID is required'),
    body('slotId').isUUID().withMessage('Valid slot ID is required'),
  ],
  handleValidationErrors,
  tokenController.insertEmergency
);

/**
 * GET /api/tokens/slot/:slotId/queue
 * Get slot queue
 */
router.get(
  '/slot/:slotId/queue',
  [param('slotId').isUUID().withMessage('Valid slot ID is required')],
  handleValidationErrors,
  tokenController.getSlotQueue
);

/**
 * POST /api/tokens/doctor/delay
 * Handle doctor delay
 */
router.post(
  '/doctor/delay',
  authenticateToken,
  authorizeRole('admin', 'staff'),
  [
    body('doctorId').isUUID().withMessage('Valid doctor ID is required'),
    body('slotId').isUUID().withMessage('Valid slot ID is required'),
    body('delayMinutes').isInt({ min: 0 }).withMessage('Valid delay minutes is required'),
  ],
  handleValidationErrors,
  tokenController.handleDoctorDelay
);

/**
 * GET /api/tokens/doctor/:doctorId/load
 * Get doctor load
 */
router.get(
  '/doctor/:doctorId/load',
  [param('doctorId').isUUID().withMessage('Valid doctor ID is required')],
  handleValidationErrors,
  tokenController.getDoctorLoad
);

/**
 * GET /api/tokens/search/:tokenNumber
 * Search token by token number
 */
router.get(
  '/search/:tokenNumber',
  [param('tokenNumber').notEmpty().withMessage('Token number is required')],
  handleValidationErrors,
  tokenController.getTokenByNumber
);

module.exports = router;
