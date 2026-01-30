/**
 * Doctor Routes
 */

const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const doctorController = require('../controllers/doctorController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

/**
 * POST /api/doctors
 * Add new doctor (admin only)
 */
router.post(
  '/',
  authenticateToken,
  authorizeRole('admin'),
  [
    body('name').notEmpty().withMessage('Doctor name is required'),
    body('specialization').notEmpty().withMessage('Specialization is required'),
    body('licenseNumber').notEmpty().withMessage('License number is required'),
  ],
  handleValidationErrors,
  doctorController.addDoctor
);

/**
 * GET /api/doctors
 * Get all doctors
 */
router.get('/', doctorController.getAllDoctors);

/**
 * GET /api/doctors/:doctorId
 * Get doctor by ID
 */
router.get(
  '/:doctorId',
  [param('doctorId').isUUID().withMessage('Valid doctor ID is required')],
  handleValidationErrors,
  doctorController.getDoctorById
);

/**
 * PUT /api/doctors/:doctorId
 * Update doctor information
 */
router.put(
  '/:doctorId',
  authenticateToken,
  authorizeRole('admin'),
  [param('doctorId').isUUID().withMessage('Valid doctor ID is required')],
  handleValidationErrors,
  doctorController.updateDoctor
);

/**
 * DELETE /api/doctors/:doctorId
 * Delete doctor
 */
router.delete(
  '/:doctorId',
  authenticateToken,
  authorizeRole('admin'),
  [param('doctorId').isUUID().withMessage('Valid doctor ID is required')],
  handleValidationErrors,
  doctorController.deleteDoctor
);

module.exports = router;
