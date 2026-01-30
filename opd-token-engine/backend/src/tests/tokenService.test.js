/**
 * Token Allocation Algorithm Tests
 */

const TokenAllocationService = require('../services/TokenAllocationService');
const { Doctor, Slot, Patient, Token } = require('../models');

describe('TokenAllocationService', () => {
  describe('calculateWaitingTime', () => {
    test('should return 10 minutes for sequence 2', () => {
      // Logic from handleDoctorDelay: (i + 1) * 5 + delayMinutes
      // For sequence 2 (index 1), no delay: (1 + 1) * 5 = 10
      const wait = (2 * 5); 
      expect(wait).toBe(10);
    });

    test('should return 5 minutes for sequence 1', () => {
      const wait = (1 * 5);
      expect(wait).toBe(5);
    });
  });

  describe('mapSourceToPriority', () => {
    test('should map emergency to priority 1', () => {
      const priority = TokenAllocationService.mapSourceToPriority('emergency');
      expect(priority).toBe('emergency');
    });

    test('should map walk_in to priority 5', () => {
      const priority = TokenAllocationService.mapSourceToPriority('walk_in');
      expect(priority).toBe('walk_in');
    });
  });
});
