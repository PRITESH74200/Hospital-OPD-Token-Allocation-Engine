/**
 * Token Controller
 * Handles token management and allocation operations
 */

const { Token, Patient, Doctor, Slot } = require('../models');
const TokenAllocationService = require('../services/TokenAllocationService');
const logger = require('../utils/logger');

/**
 * Create token
 */
exports.createToken = async (req, res, next) => {
  try {
    const { patientId, doctorId, slotId, source } = req.body;

    // Validate input
    if (!patientId || !doctorId || !source) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID, Doctor ID, and source are required',
      });
    }

    // Verify patient and doctor exist
    const patient = await Patient.findByPk(patientId);
    const doctor = await Doctor.findByPk(doctorId);

    if (!patient || !doctor) {
      return res.status(404).json({
        success: false,
        message: 'Patient or Doctor not found',
      });
    }

    // Create and allocate token
    const token = await TokenAllocationService.createAndAllocateToken({
      patientId,
      doctorId,
      slotId,
      source,
    });

    logger.info(`✓ Token ${token.tokenNumber} created for patient ${patientId}`);

    res.status(201).json({
      success: true,
      message: 'Token created successfully',
      token,
    });
  } catch (error) {
    logger.error(`✗ Error creating token: ${error.message}`);
    next(error);
  }
};

/**
 * Allocate token to slot
 */
exports.allocateToken = async (req, res, next) => {
  try {
    const { tokenId, slotId } = req.body;

    if (!tokenId || !slotId) {
      return res.status(400).json({
        success: false,
        message: 'Token ID and Slot ID are required',
      });
    }

    const token = await TokenAllocationService.allocateToken(tokenId, slotId);

    logger.info(`✓ Token ${token.tokenNumber} allocated to slot ${slotId}`);

    res.status(200).json({
      success: true,
      message: 'Token allocated successfully',
      token,
    });
  } catch (error) {
    logger.error(`✗ Error allocating token: ${error.message}`);
    next(error);
  }
};

/**
 * Get token by ID
 */
exports.getTokenById = async (req, res, next) => {
  try {
    const { tokenId } = req.params;

    const token = await Token.findByPk(tokenId, {
      include: [
        { model: Patient, as: 'patient' },
        { model: Doctor, as: 'doctor' },
        { model: Slot, as: 'slot' },
      ],
    });

    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found',
      });
    }

    res.status(200).json({
      success: true,
      token,
    });
  } catch (error) {
    logger.error(`✗ Error fetching token: ${error.message}`);
    next(error);
  }
};

/**
 * Get all tokens for a patient
 */
exports.getPatientTokens = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const tokens = await Token.findAll({
      where: { patientId },
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Slot, as: 'slot' },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      count: tokens.length,
      tokens,
    });
  } catch (error) {
    logger.error(`✗ Error fetching patient tokens: ${error.message}`);
    next(error);
  }
};

/**
 * Cancel token
 */
exports.cancelToken = async (req, res, next) => {
  try {
    const { tokenId } = req.params;
    const { reason } = req.body;

    const token = await TokenAllocationService.cancelToken(tokenId, reason);

    logger.info(`✓ Token ${token.tokenNumber} cancelled`);

    res.status(200).json({
      success: true,
      message: 'Token cancelled successfully',
      token,
    });
  } catch (error) {
    logger.error(`✗ Error cancelling token: ${error.message}`);
    next(error);
  }
};

/**
 * Mark token as no-show
 */
exports.markNoShow = async (req, res, next) => {
  try {
    const { tokenId } = req.params;

    const token = await TokenAllocationService.markNoShow(tokenId);

    logger.info(`✓ Token ${token.tokenNumber} marked as no-show`);

    res.status(200).json({
      success: true,
      message: 'Token marked as no-show',
      token,
    });
  } catch (error) {
    logger.error(`✗ Error marking no-show: ${error.message}`);
    next(error);
  }
};

/**
 * Insert emergency token
 */
exports.insertEmergency = async (req, res, next) => {
  try {
    const { patientName, patientPhone, doctorId, slotId } = req.body;

    if (!patientName || !patientPhone || !doctorId || !slotId) {
      return res.status(400).json({
        success: false,
        message: 'Patient name, phone, doctor ID, and slot ID are required',
      });
    }

    const token = await TokenAllocationService.insertEmergencyToken(
      { name: patientName, phone: patientPhone },
      doctorId,
      slotId
    );

    logger.info(`✓ Emergency token created: ${token.tokenNumber}`);

    res.status(201).json({
      success: true,
      message: 'Emergency token created successfully',
      token,
    });
  } catch (error) {
    logger.error(`✗ Error creating emergency token: ${error.message}`);
    next(error);
  }
};

/**
 * Get slot queue
 */
exports.getSlotQueue = async (req, res, next) => {
  try {
    const { slotId } = req.params;

    const slot = await Slot.findByPk(slotId, {
      include: [{ model: Doctor, as: 'doctor' }],
    });

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    const tokens = await TokenAllocationService.getSlotQueue(slotId);

    res.status(200).json({
      success: true,
      slotId,
      doctor: slot.doctor,
      queueLength: tokens.length,
      tokens,
    });
  } catch (error) {
    logger.error(`✗ Error fetching slot queue: ${error.message}`);
    next(error);
  }
};

/**
 * Handle doctor delay
 */
exports.handleDoctorDelay = async (req, res, next) => {
  try {
    const { doctorId, slotId, delayMinutes } = req.body;

    if (!doctorId || !slotId || delayMinutes === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID, slot ID, and delay minutes are required',
      });
    }

    const result = await TokenAllocationService.handleDoctorDelay(
      doctorId,
      delayMinutes,
      slotId
    );

    logger.info(`✓ Doctor ${doctorId} delay handled: ${delayMinutes} minutes`);

    res.status(200).json({
      success: true,
      message: 'Doctor delay recorded',
      result,
    });
  } catch (error) {
    logger.error(`✗ Error handling doctor delay: ${error.message}`);
    next(error);
  }
};

/**
 * Get doctor load
 */
exports.getDoctorLoad = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required',
      });
    }

    const load = await TokenAllocationService.getDoctorLoad(doctorId, date);

    res.status(200).json({
      success: true,
      load,
    });
  } catch (error) {
    logger.error(`✗ Error fetching doctor load: ${error.message}`);
    next(error);
  }
};

/**
 * Get token by token number
 */
exports.getTokenByNumber = async (req, res, next) => {
  try {
    const { tokenNumber } = req.params;

    const token = await Token.findOne({
      where: { tokenNumber },
      include: [
        { model: Patient, attributes: ['id', 'name'] },
        { model: Doctor, attributes: ['id', 'name'] },
        { model: Slot, attributes: ['id', 'startTime', 'endTime'] },
      ],
    });

    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found',
      });
    }

    res.status(200).json({
      success: true,
      token,
    });
  } catch (error) {
    logger.error(`✗ Error searching token: ${error.message}`);
    next(error);
  }
};
