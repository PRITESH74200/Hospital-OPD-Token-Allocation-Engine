/**
 * Patient Model
 * Stores patient information
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Patient = sequelize.define('Patient', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
  },
  ageGroup: {
    type: DataTypes.ENUM('child', 'adult', 'senior'),
    defaultValue: 'adult',
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other'),
  },
  address: {
    type: DataTypes.TEXT,
  },
  medicalHistory: {
    type: DataTypes.TEXT,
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
  tableName: 'patients',
});

module.exports = Patient;
