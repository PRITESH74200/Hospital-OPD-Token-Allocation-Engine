/**
 * Slot Routes
 */

const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const slotController = require('../controllers/slotController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

/**
 * POST /api/slots
 * Create new slot
 */
router.post(
  '/',
  authenticateToken,
  authorizeRole('admin'),
  [
    body('doctorId').isUUID().withMessage('Valid doctor ID is required'),
    body('slotDate').isISO8601().withMessage('Valid date is required'),
    body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('Valid start time is required'),
    body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('Valid end time is required'),
  ],
  handleValidationErrors,
  slotController.createSlot
);

/**
 * GET /api/slots
 * Get all slots
 */
router.get('/', slotController.getAllSlots);

/**
 * GET /api/slots/:slotId
 * Get slot by ID
 */
router.get(
  '/:slotId',
  [param('slotId').isUUID().withMessage('Valid slot ID is required')],
  handleValidationErrors,
  slotController.getSlotById
);

/**
 * GET /api/slots/:slotId/occupancy
 * Get slot occupancy
 */
router.get(
  '/:slotId/occupancy',
  [param('slotId').isUUID().withMessage('Valid slot ID is required')],
  handleValidationErrors,
  slotController.getSlotOccupancy
);

/**
 * PUT /api/slots/:slotId
 * Update slot status
 */
router.put(
  '/:slotId',
  authenticateToken,
  authorizeRole('admin', 'staff'),
  [param('slotId').isUUID().withMessage('Valid slot ID is required')],
  handleValidationErrors,
  slotController.updateSlotStatus
);

/**
 * DELETE /api/slots/:slotId
 * Delete slot
 */
router.delete(
  '/:slotId',
  authenticateToken,
  authorizeRole('admin'),
  [param('slotId').isUUID().withMessage('Valid slot ID is required')],
  handleValidationErrors,
  slotController.deleteSlot
);

module.exports = router;
