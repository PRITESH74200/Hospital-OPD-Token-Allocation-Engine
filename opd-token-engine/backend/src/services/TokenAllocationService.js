/**
 * Token Allocation Algorithm Service
 * Core logic for intelligent token allocation with priority handling
 * 
 * Priority Order: Emergency > Paid Priority > Follow-up > Online > Walk-in
 */

const { Token, Slot, Doctor, Patient } = require('../models');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

class TokenAllocationService {
  /**
   * Priority mapping for sorting tokens
   */
  static PRIORITY_ORDER = {
    'emergency': 1,
    'paid_priority': 2,
    'follow_up': 3,
    'online': 4,
    'walk_in': 5,
  };

  /**
   * Generate unique token number
   */
  static generateTokenNumber(doctorId, slotId) {
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `${process.env.TOKEN_PREFIX || 'OPD'}-${timestamp}-${random}`;
  }

  /**
   * Allocate token to a slot
   * Handles slot overflow with reallocation logic
   */
  static async allocateToken(tokenId, slotId, options = {}) {
    const transaction = await require('../config/database').sequelize.transaction();

    try {
      const token = await Token.findByPk(tokenId, { transaction });
      const slot = await Slot.findByPk(slotId, {
        include: [{ model: Doctor, as: 'doctor' }],
        transaction,
      });

      if (!token || !slot) {
        throw new Error('Token or Slot not found');
      }

      // Check if slot has capacity
      const currentCount = await Token.count({
        where: {
          slotId: slotId,
          status: ['pending', 'allocated', 'in_consultation'],
        },
        transaction,
      });

      if (currentCount >= slot.maxCapacity) {
        // Slot is full - attempt to reallocate to next available slot
        logger.warn(`Slot ${slotId} is at capacity. Attempting reallocation.`);
        return await this.reallocateToNextSlot(token, slot, transaction);
      }

      // Allocate to current slot
      token.slotId = slotId;
      token.status = 'allocated';
      token.sequenceNumber = currentCount + 1;
      await token.save({ transaction });

      // Update slot count
      slot.currentCount = currentCount + 1;
      await slot.save({ transaction });

      await transaction.commit();

      logger.info(
        `✓ Token ${token.tokenNumber} allocated to Slot ${slotId} with sequence ${token.sequenceNumber}`
      );

      return token;
    } catch (error) {
      await transaction.rollback();
      logger.error(`✗ Token allocation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Reallocate token to next available slot
   */
  static async reallocateToNextSlot(token, currentSlot, transaction) {
    try {
      // Find next available slot for same doctor
      const nextSlot = await Slot.findOne({
        where: {
          doctorId: currentSlot.doctorId,
          slotDate: { [require('sequelize').Op.gt]: currentSlot.slotDate },
          status: 'scheduled',
        },
        order: [['slotDate', 'ASC'], ['startTime', 'ASC']],
        transaction,
      });

      if (!nextSlot) {
        // No next slot available - mark as pending
        token.status = 'pending';
        await token.save({ transaction });
        logger.warn(`✓ Token ${token.tokenNumber} marked as pending - no future slots available`);
        return token;
      }

      // Check next slot capacity
      const nextSlotCount = await Token.count({
        where: {
          slotId: nextSlot.id,
          status: ['pending', 'allocated', 'in_consultation'],
        },
        transaction,
      });

      if (nextSlotCount >= nextSlot.maxCapacity) {
        // Next slot is also full, try recursive reallocation
        return await this.reallocateToNextSlot(token, nextSlot, transaction);
      }

      // Reallocate to next slot
      token.previousSlotId = currentSlot.id;
      token.slotId = nextSlot.id;
      token.isReallocated = true;
      token.status = 'allocated';
      token.sequenceNumber = nextSlotCount + 1;
      await token.save({ transaction });

      // Update next slot count
      nextSlot.currentCount = nextSlotCount + 1;
      await nextSlot.save({ transaction });

      logger.info(
        `✓ Token ${token.tokenNumber} reallocated from slot ${currentSlot.id} to ${nextSlot.id}`
      );

      return token;
    } catch (error) {
      logger.error(`✗ Reallocation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create and allocate token with priority handling
   */
  static async createAndAllocateToken(tokenData) {
    const transaction = await require('../config/database').sequelize.transaction();

    try {
      // Validate input
      this.validateTokenData(tokenData);

      const tokenNumber = this.generateTokenNumber(tokenData.doctorId, tokenData.slotId);

      // Create token
      const token = await Token.create(
        {
          id: uuidv4(),
          tokenNumber,
          patientId: tokenData.patientId,
          doctorId: tokenData.doctorId,
          source: tokenData.source,
          priority: this.mapSourceToPriority(tokenData.source),
          status: 'pending',
        },
        { transaction }
      );

      // If slotId provided, allocate immediately
      if (tokenData.slotId) {
        const slot = await Slot.findByPk(tokenData.slotId, { transaction });
        if (slot) {
          await this.allocateToken(token.id, tokenData.slotId, { transaction });
        }
      }

      await transaction.commit();

      logger.info(`✓ Token ${tokenNumber} created with ${token.priority} priority`);
      return token;
    } catch (error) {
      await transaction.rollback();
      logger.error(`✗ Token creation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle doctor delay - cascade token allocation
   */
  static async handleDoctorDelay(doctorId, delayMinutes, slotId) {
    const transaction = await require('../config/database').sequelize.transaction();

    try {
      const slot = await Slot.findByPk(slotId, { transaction });

      if (!slot) {
        throw new Error('Slot not found');
      }

      // Update slot with delay
      slot.delayMinutes = delayMinutes;
      slot.status = 'in_progress';
      await slot.save({ transaction });

      logger.info(`✓ Doctor ${doctorId} delay recorded: ${delayMinutes} minutes`);

      // Get all pending tokens for this slot
      const pendingTokens = await Token.findAll({
        where: {
          slotId: slotId,
          status: ['pending', 'allocated'],
        },
        order: [['sequenceNumber', 'ASC']],
        transaction,
      });

      // Adjust waiting times
      for (let i = 0; i < pendingTokens.length; i++) {
        pendingTokens[i].waitingTime = (i + 1) * 5 + delayMinutes; // Estimate 5 min per patient
        await pendingTokens[i].save({ transaction });
      }

      await transaction.commit();
      return { delayMinutes, affectedTokens: pendingTokens.length };
    } catch (error) {
      await transaction.rollback();
      logger.error(`✗ Delay handling failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle emergency insertion
   * Emergency patients get priority - may require reallocation
   */
  static async insertEmergencyToken(patientData, doctorId, slotId) {
    const transaction = await require('../config/database').sequelize.transaction();

    try {
      // Create patient if needed
      let patient = await Patient.findOne({
        where: { phone: patientData.phone },
        transaction,
      });

      if (!patient) {
        patient = await Patient.create(patientData, { transaction });
      }

      // Create emergency token with highest priority
      const tokenNumber = this.generateTokenNumber(doctorId, slotId);
      const emergencyToken = await Token.create(
        {
          id: uuidv4(),
          tokenNumber,
          patientId: patient.id,
          doctorId,
          slotId,
          source: 'emergency',
          priority: 'emergency',
          status: 'allocated',
        },
        { transaction }
      );

      // Get current tokens in slot
      const currentTokens = await Token.findAll({
        where: {
          slotId,
          status: ['allocated', 'in_consultation'],
        },
        order: [['sequenceNumber', 'ASC']],
        transaction,
      });

      // Reorder: emergency gets sequence 1, others shift down
      emergencyToken.sequenceNumber = 1;
      await emergencyToken.save({ transaction });

      // Update other tokens' sequence numbers
      for (let i = 0; i < currentTokens.length; i++) {
        currentTokens[i].sequenceNumber = i + 2;
        await currentTokens[i].save({ transaction });
      }

      await transaction.commit();

      logger.info(`✓ Emergency token ${tokenNumber} inserted for patient ${patientData.name}`);
      return emergencyToken;
    } catch (error) {
      await transaction.rollback();
      logger.error(`✗ Emergency insertion failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle token cancellation
   */
  static async cancelToken(tokenId, reason = 'unknown') {
    const transaction = await require('../config/database').sequelize.transaction();

    try {
      const token = await Token.findByPk(tokenId, { transaction });

      if (!token) {
        throw new Error('Token not found');
      }

      const oldStatus = token.status;
      token.status = 'cancelled';
      await token.save({ transaction });

      // Decrement slot count if it was allocated
      if (oldStatus === 'allocated' && token.slotId) {
        const slot = await Slot.findByPk(token.slotId, { transaction });
        if (slot && slot.currentCount > 0) {
          slot.currentCount -= 1;
          await slot.save({ transaction });
        }
      }

      // Re-sort remaining tokens
      await this.resortSlotTokens(token.slotId, transaction);

      await transaction.commit();

      logger.info(`✓ Token ${token.tokenNumber} cancelled. Reason: ${reason}`);
      return token;
    } catch (error) {
      await transaction.rollback();
      logger.error(`✗ Token cancellation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle no-show patient
   */
  static async markNoShow(tokenId) {
    try {
      const token = await Token.findByPk(tokenId);

      if (!token) {
        throw new Error('Token not found');
      }

      token.status = 'no_show';
      await token.save();

      logger.info(`✓ Token ${token.tokenNumber} marked as no-show`);
      return token;
    } catch (error) {
      logger.error(`✗ No-show marking failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Resort tokens in a slot after changes
   */
  static async resortSlotTokens(slotId, transaction) {
    try {
      const activeTokens = await Token.findAll({
        where: {
          slotId,
          status: ['pending', 'allocated', 'in_consultation'],
        },
        order: [['priority', 'ASC'], ['createdAt', 'ASC']],
        transaction,
      });

      for (let i = 0; i < activeTokens.length; i++) {
        activeTokens[i].sequenceNumber = i + 1;
        await activeTokens[i].save({ transaction });
      }

      logger.debug(`✓ Resorted ${activeTokens.length} tokens in slot ${slotId}`);
    } catch (error) {
      logger.error(`✗ Token resorting failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get slot queue with tokens
   */
  static async getSlotQueue(slotId) {
    try {
      const tokens = await Token.findAll({
        where: { slotId },
        include: [
          { model: Patient, as: 'patient' },
          { model: Doctor, as: 'doctor' },
        ],
        order: [['sequenceNumber', 'ASC']],
      });

      return tokens;
    } catch (error) {
      logger.error(`✗ Failed to fetch slot queue: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get doctor load for a day
   */
  static async getDoctorLoad(doctorId, date) {
    try {
      const slots = await Slot.findAll({
        where: {
          doctorId,
          slotDate: date,
        },
        include: [{ model: Token, as: 'tokens' }],
      });

      const totalCapacity = slots.reduce((sum, slot) => sum + slot.maxCapacity, 0);
      const totalTokens = slots.reduce((sum, slot) => sum + (slot.currentCount || 0), 0);

      return {
        doctorId,
        date,
        totalSlots: slots.length,
        totalCapacity,
        totalTokens,
        occupancy: totalCapacity > 0 ? (totalTokens / totalCapacity) * 100 : 0,
      };
    } catch (error) {
      logger.error(`✗ Failed to get doctor load: ${error.message}`);
      throw error;
    }
  }

  /**
   * Helper: Map source to priority
   */
  static mapSourceToPriority(source) {
    const priorityMap = {
      'emergency': 'emergency',
      'priority': 'paid_priority',
      'follow_up': 'follow_up',
      'online_booking': 'online',
      'walk_in': 'walk_in',
    };
    return priorityMap[source] || 'walk_in';
  }

  /**
   * Validate token data
   */
  static validateTokenData(tokenData) {
    if (!tokenData.patientId || !tokenData.doctorId) {
      throw new Error('Patient ID and Doctor ID are required');
    }
    if (!['online_booking', 'walk_in', 'priority', 'follow_up', 'emergency'].includes(tokenData.source)) {
      throw new Error('Invalid token source');
    }
  }
}

module.exports = TokenAllocationService;
