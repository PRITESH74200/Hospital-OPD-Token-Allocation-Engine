/**
 * Doctor Controller
 * Handles doctor management operations
 */

const { Doctor, Slot, Token } = require('../models');
const logger = require('../utils/logger');

/**
 * Add new doctor
 */
exports.addDoctor = async (req, res, next) => {
  try {
    const { name, specialization, licenseNumber, phone, email } = req.body;

    // Validate input
    if (!name || !specialization || !licenseNumber) {
      return res.status(400).json({
        success: false,
        message: 'Name, specialization, and license number are required',
      });
    }

    // Check if license already exists
    const existingDoctor = await Doctor.findOne({ where: { licenseNumber } });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: 'Doctor with this license number already exists',
      });
    }

    // Create doctor
    const doctor = await Doctor.create({
      name,
      specialization,
      licenseNumber,
      phone,
      email,
    });

    logger.info(`✓ New doctor added: ${name} (${specialization})`);

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      doctor,
    });
  } catch (error) {
    logger.error(`✗ Error adding doctor: ${error.message}`);
    next(error);
  }
};

/**
 * Get all doctors
 */
exports.getAllDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.findAll({
      include: [{ model: Slot, as: 'slots' }],
      order: [['name', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    logger.error(`✗ Error fetching doctors: ${error.message}`);
    next(error);
  }
};

/**
 * Get doctor by ID
 */
exports.getDoctorById = async (req, res, next) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findByPk(doctorId, {
      include: [{ model: Slot, as: 'slots' }],
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    logger.error(`✗ Error fetching doctor: ${error.message}`);
    next(error);
  }
};

/**
 * Update doctor information
 */
exports.updateDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { name, specialization, phone, email, availabilityStatus } = req.body;

    const doctor = await Doctor.findByPk(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    // Update fields
    if (name) doctor.name = name;
    if (specialization) doctor.specialization = specialization;
    if (phone) doctor.phone = phone;
    if (email) doctor.email = email;
    if (availabilityStatus) doctor.availabilityStatus = availabilityStatus;

    await doctor.save();

    logger.info(`✓ Doctor ${doctorId} updated`);

    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully',
      doctor,
    });
  } catch (error) {
    logger.error(`✗ Error updating doctor: ${error.message}`);
    next(error);
  }
};

/**
 * Delete doctor
 */
exports.deleteDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findByPk(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    // Check if doctor has active slots
    const activeSlots = await Slot.count({
      where: {
        doctorId,
        status: 'scheduled',
      },
    });

    if (activeSlots > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete doctor with active slots',
      });
    }

    await doctor.destroy();

    logger.info(`✓ Doctor ${doctorId} deleted`);

    res.status(200).json({
      success: true,
      message: 'Doctor deleted successfully',
    });
  } catch (error) {
    logger.error(`✗ Error deleting doctor: ${error.message}`);
    next(error);
  }
};
