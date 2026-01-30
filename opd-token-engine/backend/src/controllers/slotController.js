/**
 * Slot Controller
 * Handles OPD slot management
 */

const { Slot, Doctor, Token } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Create new slot
 */
exports.createSlot = async (req, res, next) => {
  try {
    const { doctorId, slotDate, startTime, endTime, maxCapacity } = req.body;

    // Validate input
    if (!doctorId || !slotDate || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID, slot date, start time, and end time are required',
      });
    }

    // Verify doctor exists
    const doctor = await Doctor.findByPk(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    // Check for conflicting slots
    const conflictingSlot = await Slot.findOne({
      where: {
        doctorId,
        slotDate,
        [Op.or]: [
          {
            startTime: {
              [Op.and]: [{ [Op.gte]: startTime }, { [Op.lt]: endTime }],
            },
          },
          {
            endTime: {
              [Op.and]: [{ [Op.gt]: startTime }, { [Op.lte]: endTime }],
            },
          },
        ],
      },
    });

    if (conflictingSlot) {
      return res.status(409).json({
        success: false,
        message: 'Conflicting time slot already exists for this doctor',
      });
    }

    // Create slot
    const slot = await Slot.create({
      doctorId,
      slotDate,
      startTime,
      endTime,
      maxCapacity: maxCapacity || doctor.maxPatientsPerSlot,
    });

    logger.info(`✓ New slot created for doctor ${doctorId}: ${slotDate} ${startTime}-${endTime}`);

    res.status(201).json({
      success: true,
      message: 'Slot created successfully',
      slot,
    });
  } catch (error) {
    logger.error(`✗ Error creating slot: ${error.message}`);
    next(error);
  }
};

/**
 * Get all slots
 */
exports.getAllSlots = async (req, res, next) => {
  try {
    const { doctorId, date, status } = req.query;

    const where = {};

    if (doctorId) where.doctorId = doctorId;
    if (date) where.slotDate = date;
    if (status) where.status = status;

    const slots = await Slot.findAll({
      where,
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Token, as: 'tokens' },
      ],
      order: [['slotDate', 'ASC'], ['startTime', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots,
    });
  } catch (error) {
    logger.error(`✗ Error fetching slots: ${error.message}`);
    next(error);
  }
};

/**
 * Get slot by ID
 */
exports.getSlotById = async (req, res, next) => {
  try {
    const { slotId } = req.params;

    const slot = await Slot.findByPk(slotId, {
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Token, as: 'tokens' },
      ],
    });

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    res.status(200).json({
      success: true,
      slot,
    });
  } catch (error) {
    logger.error(`✗ Error fetching slot: ${error.message}`);
    next(error);
  }
};

/**
 * Update slot status
 */
exports.updateSlotStatus = async (req, res, next) => {
  try {
    const { slotId } = req.params;
    const { status, delayMinutes } = req.body;

    const slot = await Slot.findByPk(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    if (status) slot.status = status;
    if (delayMinutes !== undefined) slot.delayMinutes = delayMinutes;

    await slot.save();

    logger.info(`✓ Slot ${slotId} status updated to ${status}`);

    res.status(200).json({
      success: true,
      message: 'Slot updated successfully',
      slot,
    });
  } catch (error) {
    logger.error(`✗ Error updating slot: ${error.message}`);
    next(error);
  }
};

/**
 * Get slot occupancy
 */
exports.getSlotOccupancy = async (req, res, next) => {
  try {
    const { slotId } = req.params;

    const slot = await Slot.findByPk(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    const tokenCount = await Token.count({
      where: {
        slotId,
        status: ['pending', 'allocated', 'in_consultation'],
      },
    });

    const occupancy = Math.round((tokenCount / slot.maxCapacity) * 100);

    res.status(200).json({
      success: true,
      slotId,
      maxCapacity: slot.maxCapacity,
      currentCount: tokenCount,
      occupancy: `${occupancy}%`,
      isAvailable: tokenCount < slot.maxCapacity,
    });
  } catch (error) {
    logger.error(`✗ Error fetching slot occupancy: ${error.message}`);
    next(error);
  }
};

/**
 * Delete slot
 */
exports.deleteSlot = async (req, res, next) => {
  try {
    const { slotId } = req.params;

    const slot = await Slot.findByPk(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    // Check if slot has allocated tokens
    const tokenCount = await Token.count({
      where: {
        slotId,
        status: ['allocated', 'in_consultation'],
      },
    });

    if (tokenCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete slot with allocated tokens',
      });
    }

    await slot.destroy();

    logger.info(`✓ Slot ${slotId} deleted`);

    res.status(200).json({
      success: true,
      message: 'Slot deleted successfully',
    });
  } catch (error) {
    logger.error(`✗ Error deleting slot: ${error.message}`);
    next(error);
  }
};
