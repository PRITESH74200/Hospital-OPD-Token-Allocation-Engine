/**
 * Index for all models
 * Exports models with associations
 */

const { sequelize } = require('../config/database');
const User = require('./User');
const Doctor = require('./Doctor');
const Slot = require('./Slot');
const Patient = require('./Patient');
const Token = require('./Token');

// Define associations
// Doctor & Slot (1:N)
Doctor.hasMany(Slot, { foreignKey: 'doctorId', as: 'slots' });
Slot.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

// Patient & Token (1:N)
Patient.hasMany(Token, { foreignKey: 'patientId', as: 'tokens' });
Token.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

// Doctor & Token (1:N)
Doctor.hasMany(Token, { foreignKey: 'doctorId', as: 'tokens' });
Token.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

// Slot & Token (1:N)
Slot.hasMany(Token, { foreignKey: 'slotId', as: 'tokens' });
Token.belongsTo(Slot, { foreignKey: 'slotId', as: 'slot' });

// Sync database
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✓ Database synchronized successfully');
  } catch (error) {
    console.error('✗ Error syncing database:', error);
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  User,
  Doctor,
  Slot,
  Patient,
  Token,
};
