/**
 * Dashboard Routes
 * Statistics and analytics endpoints
 */

const express = require('express');
const router = express.Router();
const { Token, Slot, Doctor, Patient } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/dashboard/summary
 * Get dashboard summary for a specific date
 */
router.get('/summary', authenticateToken, async (req, res, next) => {
  try {
    const { date } = req.query;
    const today = date || new Date().toISOString().split('T')[0];

    // Get slots for today
    const slots = await Slot.findAll({
      where: {
        slotDate: today,
      },
      include: [{ model: Doctor, as: 'doctor' }],
    });

    // Get token statistics
    const totalTokens = await Token.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(`${today}T00:00:00`),
          [Op.lte]: new Date(`${today}T23:59:59`),
        },
      },
    });

    const completedTokens = await Token.count({
      where: {
        status: 'completed',
        createdAt: {
          [Op.gte]: new Date(`${today}T00:00:00`),
          [Op.lte]: new Date(`${today}T23:59:59`),
        },
      },
    });

    const pendingTokens = await Token.count({
      where: {
        status: ['pending', 'allocated'],
        createdAt: {
          [Op.gte]: new Date(`${today}T00:00:00`),
          [Op.lte]: new Date(`${today}T23:59:59`),
        },
      },
    });

    const cancelledTokens = await Token.count({
      where: {
        status: 'cancelled',
        createdAt: {
          [Op.gte]: new Date(`${today}T00:00:00`),
          [Op.lte]: new Date(`${today}T23:59:59`),
        },
      },
    });

    const totalCapacity = slots.reduce((sum, slot) => sum + slot.maxCapacity, 0);
    const totalOccupancy = slots.reduce((sum, slot) => sum + (slot.currentCount || 0), 0);

    res.status(200).json({
      success: true,
      date: today,
      summary: {
        totalSlots: slots.length,
        totalDoctors: new Set(slots.map((s) => s.doctorId)).size,
        totalTokens,
        completedTokens,
        pendingTokens,
        cancelledTokens,
        totalCapacity,
        totalOccupancy,
        occupancyPercentage: totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0,
      },
    });
  } catch (error) {
    logger.error(`✗ Error fetching dashboard summary: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/dashboard/slots
 * Get slot status and occupancy
 */
router.get('/slots', authenticateToken, async (req, res, next) => {
  try {
    const { date } = req.query;
    const today = date || new Date().toISOString().split('T')[0];

    const slots = await Slot.findAll({
      where: {
        slotDate: today,
      },
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Token, as: 'tokens' },
      ],
      order: [['startTime', 'ASC']],
    });

    const slotData = slots.map((slot) => ({
      id: slot.id,
      doctor: slot.doctor.name,
      specialization: slot.doctor.specialization,
      startTime: slot.startTime,
      endTime: slot.endTime,
      maxCapacity: slot.maxCapacity,
      currentCount: slot.currentCount || 0,
      occupancyPercentage: Math.round((slot.currentCount / slot.maxCapacity) * 100),
      status: slot.status,
      delayMinutes: slot.delayMinutes,
    }));

    res.status(200).json({
      success: true,
      date: today,
      slots: slotData,
    });
  } catch (error) {
    logger.error(`✗ Error fetching slot status: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/dashboard/queue/:slotId
 * Get queue status for a specific slot
 */
router.get('/queue/:slotId', authenticateToken, async (req, res, next) => {
  try {
    const { slotId } = req.params;

    const slot = await Slot.findByPk(slotId, {
      include: [
        { model: Doctor, as: 'doctor' },
        {
          model: Token,
          as: 'tokens',
          include: [{ model: Patient, as: 'patient' }],
        },
      ],
    });

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    const tokens = slot.tokens
      .filter((t) => ['pending', 'allocated', 'in_consultation'].includes(t.status))
      .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
      .map((token) => ({
        id: token.id,
        tokenNumber: token.tokenNumber,
        patientName: token.patient.name,
        priority: token.priority,
        source: token.source,
        sequenceNumber: token.sequenceNumber,
        status: token.status,
      }));

    res.status(200).json({
      success: true,
      slotId,
      doctor: slot.doctor.name,
      queueLength: tokens.length,
      tokens,
    });
  } catch (error) {
    logger.error(`✗ Error fetching queue status: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/dashboard/doctor-load/:doctorId
 * Get doctor load for today
 */
router.get('/doctor-load/:doctorId', authenticateToken, async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    const today = date || new Date().toISOString().split('T')[0];

    const slots = await Slot.findAll({
      where: {
        doctorId,
        slotDate: today,
      },
      include: [{ model: Token, as: 'tokens' }],
    });

    const slotSummary = slots.map((slot) => ({
      slotId: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      maxCapacity: slot.maxCapacity,
      currentCount: slot.currentCount || 0,
      occupancy: Math.round(((slot.currentCount || 0) / slot.maxCapacity) * 100),
    }));

    const totalCapacity = slots.reduce((sum, s) => sum + s.maxCapacity, 0);
    const totalTokens = slots.reduce((sum, s) => sum + (s.currentCount || 0), 0);

    res.status(200).json({
      success: true,
      doctorId,
      date: today,
      totalSlots: slots.length,
      totalCapacity,
      totalTokens,
      overallOccupancy: totalCapacity > 0 ? Math.round((totalTokens / totalCapacity) * 100) : 0,
      slots: slotSummary,
    });
  } catch (error) {
    logger.error(`✗ Error fetching doctor load: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/dashboard/statistics
 * Get system-wide statistics
 */
router.get('/statistics', authenticateToken, async (req, res, next) => {
  try {
    const totalDoctors = await Doctor.count();
    const totalPatients = await Patient.count();
    const totalSlots = await Slot.count();
    const totalTokens = await Token.count();

    const tokensBySource = await Token.findAll({
      attributes: ['source', [require('sequelize').fn('COUNT', require('sequelize').col('*')), 'count']],
      group: ['source'],
      raw: true,
    });

    const tokensByPriority = await Token.findAll({
      attributes: ['priority', [require('sequelize').fn('COUNT', require('sequelize').col('*')), 'count']],
      group: ['priority'],
      raw: true,
    });

    const tokensByStatus = await Token.findAll({
      attributes: ['status', [require('sequelize').fn('COUNT', require('sequelize').col('*')), 'count']],
      group: ['status'],
      raw: true,
    });

    res.status(200).json({
      success: true,
      statistics: {
        totalDoctors,
        totalPatients,
        totalSlots,
        totalTokens,
        tokensBySource: Object.fromEntries(tokensBySource.map((item) => [item.source, item.count])),
        tokensByPriority: Object.fromEntries(tokensByPriority.map((item) => [item.priority, item.count])),
        tokensByStatus: Object.fromEntries(tokensByStatus.map((item) => [item.status, item.count])),
      },
    });
  } catch (error) {
    logger.error(`✗ Error fetching statistics: ${error.message}`);
    next(error);
  }
});

module.exports = router;
