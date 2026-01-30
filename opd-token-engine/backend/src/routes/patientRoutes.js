/**
 * Patient Routes
 */

const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { Patient } = require('../models');
const logger = require('../utils/logger');
const { handleValidationErrors } = require('../middleware/validation');

/**
 * POST /api/patients
 * Create new patient
 */
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Patient name is required'),
    body('phone').notEmpty().withMessage('Phone number is required'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const { name, phone, email, ageGroup, gender, address } = req.body;

      // Check if patient exists
      const existingPatient = await Patient.findOne({ where: { phone } });

      if (existingPatient) {
        return res.status(409).json({
          success: false,
          message: 'Patient with this phone number already exists',
        });
      }

      const patient = await Patient.create({
        name,
        phone,
        email,
        ageGroup,
        gender,
        address,
      });

      logger.info(`✓ New patient created: ${name} (${phone})`);

      res.status(201).json({
        success: true,
        message: 'Patient created successfully',
        patient,
      });
    } catch (error) {
      logger.error(`✗ Error creating patient: ${error.message}`);
      next(error);
    }
  }
);

/**
 * GET /api/patients
 * Get all patients
 */
router.get('/', async (req, res, next) => {
  try {
    const patients = await Patient.findAll({
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    logger.error(`✗ Error fetching patients: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/patients/:patientId
 * Get patient by ID
 */
router.get(
  '/:patientId',
  [param('patientId').isUUID().withMessage('Valid patient ID is required')],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const { patientId } = req.params;

      const patient = await Patient.findByPk(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      res.status(200).json({
        success: true,
        patient,
      });
    } catch (error) {
      logger.error(`✗ Error fetching patient: ${error.message}`);
      next(error);
    }
  }
);

/**
 * PUT /api/patients/:patientId
 * Update patient information
 */
router.put(
  '/:patientId',
  [param('patientId').isUUID().withMessage('Valid patient ID is required')],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const { patientId } = req.params;
      const { name, phone, email, ageGroup, gender, address, medicalHistory } = req.body;

      const patient = await Patient.findByPk(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      // Update fields
      if (name) patient.name = name;
      if (phone) patient.phone = phone;
      if (email) patient.email = email;
      if (ageGroup) patient.ageGroup = ageGroup;
      if (gender) patient.gender = gender;
      if (address) patient.address = address;
      if (medicalHistory) patient.medicalHistory = medicalHistory;

      await patient.save();

      logger.info(`✓ Patient ${patientId} updated`);

      res.status(200).json({
        success: true,
        message: 'Patient updated successfully',
        patient,
      });
    } catch (error) {
      logger.error(`✗ Error updating patient: ${error.message}`);
      next(error);
    }
  }
);

module.exports = router;
