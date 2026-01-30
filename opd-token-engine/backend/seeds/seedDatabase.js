/**
 * Database Seeding Script
 * Populates initial data for testing and demonstration
 */

require('dotenv').config();
const { sequelize, syncDatabase, User, Doctor, Slot, Patient, Token } = require('../src/models');
const { hashPassword } = require('../src/utils/password');
const logger = require('../src/utils/logger');
const { v4: uuidv4 } = require('uuid');

const seedDatabase = async () => {
  try {
    logger.info('🌱 Starting database seeding...');

    // Sync database
    await syncDatabase(false);

    // Clear existing data (optional)
    // await sequelize.truncate({ cascade: true });

    // Create users
    logger.info('👤 Creating users...');
    const adminPassword = await hashPassword('admin123');
    const receptionPassword = await hashPassword('reception123');

    const admin = await User.findOrCreate({
      where: { email: 'admin@hospital.com' },
      defaults: {
        name: 'Admin User',
        email: 'admin@hospital.com',
        password: adminPassword,
        role: 'admin',
        phone: '9876543210',
      },
    });

    const reception = await User.findOrCreate({
      where: { email: 'reception@hospital.com' },
      defaults: {
        name: 'Reception Desk',
        email: 'reception@hospital.com',
        password: receptionPassword,
        role: 'reception',
        phone: '9876543211',
      },
    });

    logger.info('✓ Users created');

    // Create doctors
    logger.info('👨‍⚕️ Creating doctors...');
    const doctors = [];

    const doctorSpecs = [
      { name: 'Dr. Rajesh Kumar', specialization: 'General Medicine' },
      { name: 'Dr. Priya Singh', specialization: 'Pediatrics' },
      { name: 'Dr. Amit Patel', specialization: 'Cardiology' },
      { name: 'Dr. Neha Gupta', specialization: 'Dermatology' },
      { name: 'Dr. Vijay Sharma', specialization: 'Orthopedics' },
    ];

    for (const spec of doctorSpecs) {
      const [doctor] = await Doctor.findOrCreate({
        where: { licenseNumber: `LIC-${spec.name.replace(/\s/g, '-').toUpperCase()}` },
        defaults: {
          name: spec.name,
          specialization: spec.specialization,
          licenseNumber: `LIC-${spec.name.replace(/\s/g, '-').toUpperCase()}`,
          phone: `987654${Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, '0')}`,
          email: `${spec.name.toLowerCase().replace(/\s/g, '.')}@hospital.com`,
          maxPatientsPerSlot: 10,
        },
      });
      doctors.push(doctor);
    }

    logger.info(`✓ ${doctors.length} doctors created`);

    // Create slots for today
    logger.info('⏰ Creating slots...');
    const today = new Date();
    const slots = [];

    const timeSlots = [
      { start: '09:00', end: '11:00' },
      { start: '11:00', end: '13:00' },
      { start: '14:00', end: '16:00' },
      { start: '16:00', end: '18:00' },
    ];

    for (const doctor of doctors) {
      for (const time of timeSlots) {
        const [slot] = await Slot.findOrCreate({
          where: {
            doctorId: doctor.id,
            slotDate: today.toISOString().split('T')[0],
            startTime: time.start,
          },
          defaults: {
            doctorId: doctor.id,
            slotDate: today.toISOString().split('T')[0],
            startTime: time.start,
            endTime: time.end,
            maxCapacity: 10,
            status: 'scheduled',
          },
        });
        slots.push(slot);
      }
    }

    logger.info(`✓ ${slots.length} slots created`);

    // Create patients
    logger.info('🏥 Creating patients...');
    const patients = [];
    const patientNames = [
      'Rajesh Kumar',
      'Priya Sharma',
      'Amit Singh',
      'Neha Patel',
      'Vikram Gupta',
      'Anjali Verma',
      'Rohan Bhat',
      'Divya Nair',
      'Akshay Desai',
      'Pooja Iyer',
      'Sanjay Reddy',
      'Kavya Menon',
      'Arjun Kapoor',
      'Nidhi Das',
      'Rohit Joshi',
    ];

    for (const name of patientNames) {
      const phone = `98765${Math.floor(Math.random() * 100000)
        .toString()
        .padStart(5, '0')}`;
      const [patient] = await Patient.findOrCreate({
        where: { phone },
        defaults: {
          name,
          phone,
          email: `${name.toLowerCase().replace(/\s/g, '.')}@patient.com`,
          ageGroup: ['child', 'adult', 'senior'][Math.floor(Math.random() * 3)],
          gender: ['male', 'female', 'other'][Math.floor(Math.random() * 3)],
        },
      });
      patients.push(patient);
    }

    logger.info(`✓ ${patients.length} patients created`);

    // Create sample tokens
    logger.info('🎫 Creating sample tokens...');
    const sources = ['online_booking', 'walk_in', 'priority', 'follow_up'];
    let tokenCount = 0;

    for (let i = 0; i < 30; i++) {
      const patient = patients[Math.floor(Math.random() * patients.length)];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];

      const priorityMap = {
        'online_booking': 'online',
        'walk_in': 'walk_in',
        'priority': 'paid_priority',
        'follow_up': 'follow_up',
      };

      const tokenNumber = `OPD-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, '0')}`;

      const [token] = await Token.findOrCreate({
        where: { tokenNumber },
        defaults: {
          tokenNumber,
          patientId: patient.id,
          doctorId: slot.doctorId,
          slotId: slot.id,
          source,
          priority: priorityMap[source],
          status: 'allocated',
          sequenceNumber: Math.floor(Math.random() * 5) + 1,
        },
      });
      tokenCount++;
    }

    logger.info(`✓ ${tokenCount} tokens created`);

    logger.info('✅ Database seeding completed successfully!');
    logger.info('\n📋 Credentials for testing:');
    logger.info('Admin Login: admin@hospital.com / admin123');
    logger.info('Reception Login: reception@hospital.com / reception123');
    logger.info('\n');

    await sequelize.close();
  } catch (error) {
    logger.error(`✗ Seeding failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();
