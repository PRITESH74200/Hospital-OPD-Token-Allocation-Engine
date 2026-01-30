/**
 * OPD Simulation Module
 * Simulates one complete OPD day with realistic scenarios
 * Includes delays, cancellations, emergency insertions, and no-shows
 */

require('dotenv').config();
const logger = require('../utils/logger');
const { testConnection } = require('../config/database');
const { Doctor, Slot, Patient, Token } = require('../models');
const TokenAllocationService = require('../services/TokenAllocationService');
const { v4: uuidv4 } = require('uuid');

class OPDSimulator {
  constructor() {
    this.simulationLog = [];
    this.metrics = {
      totalTokensCreated: 0,
      tokensCompleted: 0,
      tokensCancelled: 0,
      emergenciesHandled: 0,
      delaysHandled: 0,
      noShowsOccurred: 0,
      reallocationsPerformed: 0,
    };
  }

  /**
   * Log simulation events
   */
  log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;

    if (type === 'error') {
      logger.error(logEntry);
    } else if (type === 'warn') {
      logger.warn(logEntry);
    } else {
      logger.info(logEntry);
    }

    this.simulationLog.push(logEntry);
  }

  /**
   * Main simulation function
   */
  async runSimulation() {
    try {
      this.log('🏥 === OPD DAY SIMULATION STARTED ===');
      this.log('⏰ Simulating one complete OPD day with realistic scenarios\n');

      await testConnection();

      // Get simulation date
      const simulationDate = new Date().toISOString().split('T')[0];
      this.log(`📅 Simulation Date: ${simulationDate}`);

      // Get available doctors and slots
      const doctors = await Doctor.findAll({ limit: 3 });
      if (doctors.length === 0) {
        this.log('❌ No doctors found. Run seeding first: npm run seed', 'error');
        return;
      }

      this.log(`\n👨‍⚕️ Available Doctors: ${doctors.length}`);
      doctors.forEach((d) => this.log(`  • ${d.name} (${d.specialization})`));

      // Get slots for today
      const slots = await Slot.findAll({
        where: { slotDate: simulationDate },
        include: [{ model: Doctor, as: 'doctor' }],
      });

      this.log(`\n⏰ Available Slots: ${slots.length}`);
      slots.forEach((s) => {
        this.log(
          `  • ${s.doctor.name}: ${s.startTime}-${s.endTime} (Capacity: ${s.maxCapacity})`
        );
      });

      if (slots.length === 0) {
        this.log('❌ No slots found for today. Run seeding first: npm run seed', 'error');
        return;
      }

      // Phase 1: Generate online booking tokens
      this.log('\n\n📱 === PHASE 1: ONLINE BOOKING (9:00 AM) ===');
      await this.generateOnlineTokens(slots, 12);

      // Phase 2: Walk-in patients
      this.log('\n\n🚶 === PHASE 2: WALK-IN PATIENTS (10:00 AM) ===');
      await this.generateWalkInTokens(slots, 8);

      // Phase 3: Simulate doctor delay
      this.log('\n\n⏳ === PHASE 3: DOCTOR DELAY (10:30 AM) ===');
      await this.simulateDoctorDelay(slots[0], 15);

      // Phase 4: Emergency insertion
      this.log('\n\n🚨 === PHASE 4: EMERGENCY INSERTION (11:00 AM) ===');
      await this.insertEmergencyToken(slots[0]);

      // Phase 5: Generate follow-up tokens
      this.log('\n\n🔄 === PHASE 5: FOLLOW-UP PATIENTS (12:00 PM) ===');
      await this.generateFollowUpTokens(slots, 5);

      // Phase 6: Mark no-shows
      this.log('\n\n❌ === PHASE 6: NO-SHOW HANDLING (13:00 PM) ===');
      await this.simulateNoShows();

      // Phase 7: Patient cancellations
      this.log('\n\n🛑 === PHASE 7: CANCELLATIONS (14:00 PM) ===');
      await this.simulateCancellations();

      // Phase 8: Afternoon walk-ins
      this.log('\n\n🚶 === PHASE 8: AFTERNOON WALK-INS (14:30 PM) ===');
      await this.generateWalkInTokens(slots, 6);

      // Final report
      await this.generateFinalReport();

      this.log('\n✅ === SIMULATION COMPLETED ===\n');
    } catch (error) {
      this.log(`❌ Simulation error: ${error.message}`, 'error');
      logger.error(error);
    }
  }

  /**
   * Generate online booking tokens
   */
  async generateOnlineTokens(slots, count) {
    try {
      const patients = await Patient.findAll({ limit: count });

      this.log(`Generating ${count} online booking tokens...`);

      for (let i = 0; i < Math.min(count, patients.length); i++) {
        const patient = patients[i];
        const slot = slots[Math.floor(Math.random() * slots.length)];

        try {
          const token = await TokenAllocationService.createAndAllocateToken({
            patientId: patient.id,
            doctorId: slot.doctorId,
            slotId: slot.id,
            source: 'online_booking',
          });

          this.log(
            `  ✓ Token ${token.tokenNumber} for ${patient.name} allocated to ${slot.doctor.name}`
          );
          this.metrics.totalTokensCreated++;
        } catch (error) {
          this.log(`  ✗ Failed to create token for ${patient.name}: ${error.message}`, 'warn');
        }
      }

      this.log(`✓ Generated ${Math.min(count, patients.length)} online booking tokens`);
    } catch (error) {
      this.log(`Error in online booking generation: ${error.message}`, 'error');
    }
  }

  /**
   * Generate walk-in tokens
   */
  async generateWalkInTokens(slots, count) {
    try {
      this.log(`Generating ${count} walk-in tokens...`);

      const firstNames = ['Vikram', 'Sneha', 'Ravi', 'Meera', 'Arun', 'Pooja'];
      const lastNames = ['Singh', 'Patel', 'Kumar', 'Sharma', 'Verma', 'Gupta'];

      for (let i = 0; i < count; i++) {
        const name =
          firstNames[Math.floor(Math.random() * firstNames.length)] +
          ' ' +
          lastNames[Math.floor(Math.random() * lastNames.length)];
        const phone = `98765${Math.floor(Math.random() * 100000)
          .toString()
          .padStart(5, '0')}`;

        const slot = slots[Math.floor(Math.random() * slots.length)];

        // Create or find patient
        const [patient] = await Patient.findOrCreate({
          where: { phone },
          defaults: { name, phone, ageGroup: 'adult', gender: 'male' },
        });

        try {
          const token = await TokenAllocationService.createAndAllocateToken({
            patientId: patient.id,
            doctorId: slot.doctorId,
            slotId: slot.id,
            source: 'walk_in',
          });

          this.log(`  ✓ Walk-in token ${token.tokenNumber} for ${name}`);
          this.metrics.totalTokensCreated++;
        } catch (error) {
          this.log(`  ✗ Failed to create walk-in token: ${error.message}`, 'warn');
        }
      }

      this.log(`✓ Generated ${count} walk-in tokens`);
    } catch (error) {
      this.log(`Error in walk-in generation: ${error.message}`, 'error');
    }
  }

  /**
   * Simulate doctor delay
   */
  async simulateDoctorDelay(slot, delayMinutes) {
    try {
      this.log(`Doctor ${slot.doctor.name} is running ${delayMinutes} minutes late...`);

      const result = await TokenAllocationService.handleDoctorDelay(
        slot.doctorId,
        delayMinutes,
        slot.id
      );

      this.log(`✓ Delay handled. ${result.affectedTokens} tokens waiting time updated`);
      this.metrics.delaysHandled++;
    } catch (error) {
      this.log(`Error simulating delay: ${error.message}`, 'error');
    }
  }

  /**
   * Insert emergency token
   */
  async insertEmergencyToken(slot) {
    try {
      this.log(`🚨 Emergency patient arriving at ${slot.doctor.name}'s clinic...`);

      const token = await TokenAllocationService.insertEmergencyToken(
        { name: 'Emergency Patient', phone: `9999999${Math.floor(Math.random() * 10)}` },
        slot.doctorId,
        slot.id
      );

      this.log(`✓ Emergency token ${token.tokenNumber} inserted with highest priority`);
      this.metrics.totalTokensCreated++;
      this.metrics.emergenciesHandled++;
    } catch (error) {
      this.log(`Error inserting emergency: ${error.message}`, 'error');
    }
  }

  /**
   * Generate follow-up tokens
   */
  async generateFollowUpTokens(slots, count) {
    try {
      this.log(`Generating ${count} follow-up patient tokens...`);

      const patients = await Patient.findAll({ limit: count });

      for (let i = 0; i < Math.min(count, patients.length); i++) {
        const patient = patients[i];
        const slot = slots[Math.floor(Math.random() * slots.length)];

        try {
          const token = await TokenAllocationService.createAndAllocateToken({
            patientId: patient.id,
            doctorId: slot.doctorId,
            slotId: slot.id,
            source: 'follow_up',
          });

          this.log(`  ✓ Follow-up token ${token.tokenNumber} for ${patient.name}`);
          this.metrics.totalTokensCreated++;
        } catch (error) {
          this.log(`  ✗ Failed: ${error.message}`, 'warn');
        }
      }

      this.log(`✓ Generated ${Math.min(count, patients.length)} follow-up tokens`);
    } catch (error) {
      this.log(`Error in follow-up generation: ${error.message}`, 'error');
    }
  }

  /**
   * Simulate no-shows
   */
  async simulateNoShows() {
    try {
      this.log('Marking no-show patients...');

      const tokens = await Token.findAll({
        where: { status: 'allocated' },
        limit: 3,
      });

      for (const token of tokens) {
        if (Math.random() > 0.3) {
          // 70% chance
          await TokenAllocationService.markNoShow(token.id);
          this.log(`  ✓ Token ${token.tokenNumber} marked as no-show`);
          this.metrics.noShowsOccurred++;
        }
      }

      this.log(`✓ No-show simulation completed (${this.metrics.noShowsOccurred} marked)`);
    } catch (error) {
      this.log(`Error simulating no-shows: ${error.message}`, 'error');
    }
  }

  /**
   * Simulate cancellations
   */
  async simulateCancellations() {
    try {
      this.log('Processing patient cancellations...');

      const tokens = await Token.findAll({
        where: { status: 'allocated' },
        limit: 2,
      });

      for (const token of tokens) {
        await TokenAllocationService.cancelToken(token.id, 'patient_request');
        this.log(`  ✓ Token ${token.tokenNumber} cancelled`);
        this.metrics.tokensCancelled++;
      }

      this.log(`✓ Cancellation simulation completed (${this.metrics.tokensCancelled} cancelled)`);
    } catch (error) {
      this.log(`Error simulating cancellations: ${error.message}`, 'error');
    }
  }

  /**
   * Generate final report
   */
  async generateFinalReport() {
    try {
      this.log('\n\n📊 === FINAL SIMULATION REPORT ===\n');

      const totalTokens = await Token.count();
      const completedTokens = await Token.count({ where: { status: 'completed' } });
      const pendingTokens = await Token.count({
        where: { status: ['pending', 'allocated'] },
      });
      const cancelledTokens = await Token.count({ where: { status: 'cancelled' } });
      const noShowTokens = await Token.count({ where: { status: 'no_show' } });

      this.log('📈 Token Statistics:');
      this.log(`  • Total Tokens Created: ${this.metrics.totalTokensCreated}`);
      this.log(`  • Completed: ${completedTokens}`);
      this.log(`  • Pending: ${pendingTokens}`);
      this.log(`  • Cancelled: ${this.metrics.tokensCancelled}`);
      this.log(`  • No-shows: ${this.metrics.noShowsOccurred}`);

      this.log('\n🔄 Operations Performed:');
      this.log(`  • Doctor Delays Handled: ${this.metrics.delaysHandled}`);
      this.log(`  • Emergency Cases: ${this.metrics.emergenciesHandled}`);
      this.log(`  • Reallocations: ${this.metrics.reallocationsPerformed}`);

      const slots = await Slot.findAll();
      let totalCapacity = 0;
      let totalOccupancy = 0;

      for (const slot of slots) {
        totalCapacity += slot.maxCapacity;
        totalOccupancy += slot.currentCount || 0;
      }

      const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;

      this.log('\n🏥 System Status:');
      this.log(`  • Total Slots: ${slots.length}`);
      this.log(`  • Total Capacity: ${totalCapacity}`);
      this.log(`  • Current Occupancy: ${totalOccupancy}`);
      this.log(`  • Occupancy Rate: ${occupancyRate}%`);

      this.log('\n✅ Simulation Status: SUCCESS');
    } catch (error) {
      this.log(`Error generating report: ${error.message}`, 'error');
    }
  }
}

// Run simulation
const simulator = new OPDSimulator();
simulator.runSimulation().then(() => {
  process.exit(0);
});

module.exports = OPDSimulator;
