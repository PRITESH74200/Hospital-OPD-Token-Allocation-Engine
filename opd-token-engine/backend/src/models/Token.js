/**
 * Token Model
 * Core model for OPD token management
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Patient = require('./Patient');
const Doctor = require('./Doctor');
const Slot = require('./Slot');

const Token = sequelize.define('Token', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  tokenNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  patientId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Patient,
      key: 'id',
    },
  },
  doctorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Doctor,
      key: 'id',
    },
  },
  slotId: {
    type: DataTypes.UUID,
    references: {
      model: Slot,
      key: 'id',
    },
  },
  source: {
    type: DataTypes.ENUM('online_booking', 'walk_in', 'priority', 'follow_up', 'emergency'),
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM('emergency', 'paid_priority', 'follow_up', 'online', 'walk_in'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'allocated', 'in_consultation', 'completed', 'cancelled', 'no_show'),
    defaultValue: 'pending',
  },
  sequenceNumber: {
    type: DataTypes.INTEGER,
  },
  waitingTime: {
    type: DataTypes.INTEGER,
    defaultValue: 0, // in minutes
  },
  consultationTime: {
    type: DataTypes.INTEGER,
    defaultValue: 0, // in minutes
  },
  isReallocated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  previousSlotId: {
    type: DataTypes.UUID,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'tokens',
});

module.exports = Token;
