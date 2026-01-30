# OPD Token Allocation Algorithm - Technical Documentation

## Table of Contents

1. [Algorithm Overview](#algorithm-overview)
2. [Priority System](#priority-system)
3. [Core Allocation Process](#core-allocation-process)
4. [Slot Capacity Management](#slot-capacity-management)
5. [Emergency Handling](#emergency-handling)
6. [Doctor Delay Management](#doctor-delay-management)
7. [Queue Reordering](#queue-reordering)
8. [Reallocation Logic](#reallocation-logic)
9. [Edge Cases & Solutions](#edge-cases--solutions)
10. [Performance Considerations](#performance-considerations)

---

## Algorithm Overview

The OPD Token Allocation Engine uses an intelligent priority-based allocation system that:

1. **Prioritizes patients** based on token source and medical urgency
2. **Manages capacity** dynamically with overflow handling
3. **Handles disruptions** (delays, cancellations, emergencies)
4. **Maintains fairness** through sequence-based queue ordering
5. **Optimizes resources** by distributing load across available slots

### Key Principles

- **Priority Over Arrival**: Higher priority tokens jump the queue
- **Elastic Capacity**: Overflow tokens reallocate to next available slots
- **Cascade Updates**: Doctor delays impact all queued patients
- **Transaction Safety**: Database consistency maintained
- **Real-time Sync**: Frontend updated immediately

---

## Priority System

### Five-Tier Priority Model

```
Priority Level 1 (EMERGENCY)       → Source: Emergency insertion
Priority Level 2 (PAID PRIORITY)   → Source: Paid priority booking
Priority Level 3 (FOLLOW-UP)       → Source: Follow-up appointment
Priority Level 4 (ONLINE)          → Source: Online booking
Priority Level 5 (WALK-IN)         → Source: Walk-in registration
```

### Priority Mapping Logic

```javascript
const PRIORITY_MAP = {
  'emergency': 1,
  'paid_priority': 2,
  'follow_up': 3,
  'online': 4,
  'walk_in': 5
};

// Lower numeric value = Higher priority
// Emergency (1) appears before Walk-in (5) in sorted queue
```

### Priority Justification

| Priority | Reason | Expected Behavior |
|----------|--------|------------------|
| Emergency | Life-threatening, requires immediate attention | Called first, bypasses queue |
| Paid Priority | Premium service, financial commitment | High priority after emergencies |
| Follow-up | Continuation of treatment, scheduled appointment | Higher than new patients |
| Online | Pre-registered, committed appointment time | Fair scheduling |
| Walk-in | Unscheduled arrival | Last priority, flexible allocation |

---

## Core Allocation Process

### Algorithm Flow Diagram

```
PATIENT ARRIVES AT RECEPTION
           ↓
    Input: patientId, doctorId, slotId, source
           ↓
    Step 1: Validate Inputs
    - Check patient exists
    - Check doctor exists
    - Check slot exists and is valid
    - Check slot date is today or future
           ↓
    Step 2: Map Source to Priority
    - walk_in → Priority 5
    - online → Priority 4
    - follow_up → Priority 3
    - paid_priority → Priority 2
    - emergency → Priority 1 (special handling)
           ↓
    Step 3: Generate Token Number
    - Format: OPD-{DATE}-{SEQUENCE}
    - Example: OPD-240131-342
           ↓
    Step 4: Check Slot Capacity
    ╭─────────────────────────────────────╮
    │ Current Count < Max Capacity?       │
    ├─────────────────────────────────────┤
    │ YES → Allocate to current slot      │
    │ NO  → Reallocate to next available  │
    │       slot recursively              │
    └─────────────────────────────────────╘
           ↓
    Step 5: Assign Sequence Number
    - sequence = currentCount + 1
    - Higher sequence = Further back in queue
           ↓
    Step 6: Save to Database
    - Create token record
    - Update slot.currentCount++
    - Set token.status = 'allocated'
           ↓
    Step 7: Return Token to Frontend
    - Display token number
    - Show queue position
    - Estimate waiting time
           ↓
    TOKEN ALLOCATED ✓
```

### Pseudocode

```javascript
function allocateToken(patientId, doctorId, slotId, source) {
  // Step 1: Validation
  if (!isValidPatient(patientId)) throw PatientNotFoundError;
  if (!isValidDoctor(doctorId)) throw DoctorNotFoundError;
  if (!isValidSlot(slotId)) throw SlotNotFoundError;
  
  // Step 2: Priority mapping
  const priority = mapSourceToPriority(source);  // 1-5
  
  // Step 3: Generate token number
  const tokenNumber = generateTokenNumber(slotId);
  
  // Step 4: Check capacity
  const slot = getSlot(slotId);
  let targetSlotId = slotId;
  
  if (slot.currentCount >= slot.maxCapacity) {
    // Slot is full, try next available
    targetSlotId = findNextAvailableSlot(doctorId, slot.slotDate);
    
    if (!targetSlotId) {
      // No available slots, create pending token
      return createPendingToken({
        patientId, doctorId, slotId: null, source, priority
      });
    }
    
    markTokenAsReallocated(targetSlotId);
  }
  
  // Step 5: Assign sequence
  const targetSlot = getSlot(targetSlotId);
  const sequenceNumber = targetSlot.currentCount + 1;
  
  // Step 6: Save token
  const token = createToken({
    patientId,
    doctorId,
    slotId: targetSlotId,
    tokenNumber,
    source,
    priority,
    sequenceNumber,
    status: 'allocated',
    waitingTime: calculateWaitingTime(sequenceNumber)
  });
  
  // Step 7: Update slot
  incrementSlotCount(targetSlotId);
  
  return token;
}
```

---

## Slot Capacity Management

### Capacity Check Algorithm

```
BEFORE TOKEN ALLOCATION:
  ├─ Check: slot.currentCount < slot.maxCapacity?
  │
  ├─ YES (Capacity Available)
  │  └─ Allocate to current slot
  │
  └─ NO (Slot Full)
     ├─ Find next doctor slot on same date
     │
     ├─ Recursive capacity check on next slot
     │ ├─ Available? → Allocate there
     │ └─ Full? → Keep checking subsequent slots
     │
     └─ If all slots full
        └─ Create pending token with status='pending'
```

### Capacity States

| State | Condition | Action |
|-------|-----------|--------|
| **Available** | currentCount < maxCapacity * 0.8 | Accept all tokens |
| **Almost Full** | 0.8 × maxCapacity ≤ currentCount < maxCapacity | Accept but warn |
| **Full** | currentCount = maxCapacity | Reallocate to next slot |
| **Overbooked** | currentCount > maxCapacity | ⚠️ System error, alert admin |

### Example Scenario

```
Doctor: Dr. Rajesh Kumar
Slots for 2024-01-31:
┌─────────────────────────────────────┐
│ Slot 1: 09:00-11:00                 │
│ Capacity: 10 | Current: 10 [FULL]  │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Slot 2: 11:00-13:00                 │
│ Capacity: 10 | Current: 7 [OK]      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Slot 3: 14:00-16:00                 │
│ Capacity: 10 | Current: 9 [OK]      │
└─────────────────────────────────────┘

NEW TOKEN ARRIVES (Walk-in)
  ↓
Try Slot 1? → Full (10/10)
  ↓
Try Slot 2? → Available (7/10) ✓
  ↓
ALLOCATE to Slot 2, Sequence: 8
Mark token as: isReallocated = true
```

---

## Emergency Handling

### Emergency Insertion Algorithm

```
EMERGENCY PATIENT ARRIVES
           ↓
    Validate emergency data
           ↓
    Get current slot queue
           ↓
    Create emergency token (priority=1)
           ↓
    Set sequenceNumber = 1
           ↓
    Update all existing tokens:
    FOR EACH existing_token IN slot:
      existing_token.sequenceNumber++
           ↓
    Save all updated tokens
           ↓
    Send notifications to:
    - Next patient in queue (moved from 1 → 2)
    - Emergency patient (priority assigned)
    - Doctor (queue updated)
           ↓
    Return new queue to frontend
```

### Priority Queue Before Emergency

```
Queue Order (by sequence):
1. Token OPD-240131-001 (Online) - Priority 4
2. Token OPD-240131-002 (Walk-in) - Priority 5
3. Token OPD-240131-003 (Online) - Priority 4
4. Token OPD-240131-004 (Walk-in) - Priority 5
```

### Priority Queue After Emergency

```
EMERGENCY INSERTION:

Before:
Sequence → [1, 2, 3, 4]
Token ID → [OPD-001, OPD-002, OPD-003, OPD-004]

After:
Sequence → [1, 2, 3, 4, 5]
Token ID → [EMRG-001, OPD-001, OPD-002, OPD-003, OPD-004]
           ↑
        NEW FIRST
```

### Emergency Token Properties

```json
{
  "id": "emrg-uuid",
  "tokenNumber": "OPD-240131-EMRG-001",
  "patientName": "Emergency Patient",
  "source": "emergency",
  "priority": 1,
  "status": "allocated",
  "sequenceNumber": 1,
  "createdAt": "2024-01-31T10:35:00Z",
  "message": "Emergency token inserted at front of queue"
}
```

### Notification Strategy

```
On emergency insertion, notify:
1. EMERGENCY PATIENT
   Message: "You are first in queue. Please approach counter."
   
2. NEXT PATIENT (now at sequence 2)
   Message: "Your position changed from 1 to 2. Emergency patient ahead."
   
3. DOCTOR
   Alert: "Emergency patient inserted. Review medical details."
   
4. RECEPTION
   Update: "Queue reordered. Emergency patient assigned."
```

---

## Doctor Delay Management

### Delay Handling Algorithm

```
DOCTOR DELAY REPORTED
           ↓
    Input: doctorId, slotId, delayMinutes
           ↓
    Step 1: Update Slot
    slot.delayMinutes += delayMinutes
    slot.status = 'in_progress'
           ↓
    Step 2: Get All Pending Tokens in Slot
    pendingTokens = GET tokens WHERE:
      - slotId = input.slotId
      - status IN ['allocated', 'in_consultation']
           ↓
    Step 3: Recalculate Waiting Times
    FOR EACH token IN pendingTokens:
      token.estimatedWaitTime += delayMinutes
           ↓
    Step 4: Update in Batch
    UPDATE all tokens simultaneously
           ↓
    Step 5: Notify All Patients
    FOR EACH token:
      SEND notification with updated wait time
           ↓
    Step 6: Update Dashboard
    Refresh all active client sessions
           ↓
    DELAY RECORDED ✓
```

### Cascade Update Example

```
Doctor: Dr. Rajesh Kumar (Slot 1: 09:00-11:00)

Before Delay:
Queue Position → Estimated Wait Time
    1 (in consultation)    →    0 minutes (being served)
    2 (allocated)          →    5 minutes
    3 (allocated)          →   10 minutes
    4 (allocated)          →   15 minutes

DOCTOR DELAYED 15 MINUTES
  ↓

After Delay:
Queue Position → Estimated Wait Time → Change
    1 (in consultation)    →    15 minutes    (+15)
    2 (allocated)          →    20 minutes    (+15)
    3 (allocated)          →    25 minutes    (+15)
    4 (allocated)          →    30 minutes    (+15)
```

### Database Transaction

```sql
BEGIN TRANSACTION;

-- 1. Update slot delay
UPDATE slots 
SET delayMinutes = delayMinutes + 15,
    status = 'in_progress',
    updatedAt = NOW()
WHERE id = 'slot-uuid';

-- 2. Update all tokens in this slot
UPDATE tokens 
SET waitingTime = waitingTime + 15,
    updatedAt = NOW()
WHERE slotId = 'slot-uuid' 
  AND status IN ('allocated', 'in_consultation');

-- 3. Log the delay event
INSERT INTO delay_events (slotId, doctorId, delayMinutes, recordedAt)
VALUES ('slot-uuid', 'doctor-uuid', 15, NOW());

COMMIT;
```

---

## Queue Reordering

### Sorting Algorithm

```javascript
function sortQueueByPriority(tokens) {
  // Primary sort: by priority (ascending, 1 = highest)
  // Secondary sort: by sequence number (ascending)
  // Tertiary sort: by createdAt (ascending)
  
  return tokens.sort((a, b) => {
    // Compare priority
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    
    // Same priority, compare sequence
    if (a.sequenceNumber !== b.sequenceNumber) {
      return a.sequenceNumber - b.sequenceNumber;
    }
    
    // Same priority and sequence, compare creation time
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}
```

### Example: Complex Queue Scenario

```
INITIAL QUEUE (Unsorted):
┌──────────────────────────────────────────┐
│ ID    │ Priority │ Sequence │ Created    │
├──────────────────────────────────────────┤
│ T001  │    4     │    1     │ 09:00:00  │
│ T002  │    5     │    2     │ 09:05:00  │
│ T003  │    3     │    3     │ 09:10:00  │ ← Follow-up (priority 3)
│ T004  │    4     │    4     │ 09:15:00  │
│ T005  │    2     │    5     │ 09:20:00  │ ← Paid Priority (priority 2)
└──────────────────────────────────────────┘

AFTER SORTING:
┌──────────────────────────────────────────┐
│ ID    │ Priority │ Sequence │ Call Order │
├──────────────────────────────────────────┤
│ T005  │    2     │    5     │     1      │ ← Call first (highest priority)
│ T003  │    3     │    3     │     2      │
│ T001  │    4     │    1     │     3      │
│ T004  │    4     │    4     │     4      │
│ T002  │    5     │    2     │     5      │ ← Call last (lowest priority)
└──────────────────────────────────────────┘
```

---

## Reallocation Logic

### Reallocation Trigger

```
REALLOCATION OCCURS WHEN:
  1. Slot is at max capacity
  2. No more recent slots available
  3. Token must wait for later slot
  4. OR another doctor's available slot
```

### Reallocation Process

```javascript
function findNextAvailableSlot(doctorId, slotDate) {
  // Get all doctor's slots for this date
  const slots = getAllDoctorSlots(doctorId, slotDate)
    .sortBy('startTime');
  
  // Find first slot with capacity
  for (let slot of slots) {
    if (slot.currentCount < slot.maxCapacity) {
      return slot.id;
    }
  }
  
  // If no doctor slots available, check next date
  const nextDate = addDays(slotDate, 1);
  return findNextAvailableSlot(doctorId, nextDate);
}
```

### Reallocation Example

```
SCENARIO:
- Doctor: Dr. Rajesh Kumar
- Today: 2024-01-31
- All morning slots FULL

REALLOCATION SEQUENCE:
  1. Slot 1 (09:00-11:00)  → FULL (10/10) ✗
  2. Slot 2 (11:00-13:00)  → FULL (10/10) ✗
  3. Slot 3 (14:00-16:00)  → Available (7/10) ✓
  
  ALLOCATE TO SLOT 3
  Mark: isReallocated = true

OR

NEXT DAY REALLOCATION:
  1. All Feb 1 slots full ✗
  2. All Feb 2 slots full ✗
  3. Feb 3, Slot 1 available (5/10) ✓
  
  ALLOCATE TO FEB 3 SLOT 1
  Mark: isReallocated = true, reallocatedToDate = "2024-02-03"
```

---

## Edge Cases & Solutions

### Edge Case 1: Slot Overflow (Accidental Overbooking)

**Problem**: currentCount exceeds maxCapacity (data consistency issue)

**Solution**:
```sql
-- Detection query
SELECT id, maxCapacity, currentCount 
FROM slots 
WHERE currentCount > maxCapacity;

-- Fix: Re-count actual tokens
UPDATE slots 
SET currentCount = (SELECT COUNT(*) FROM tokens 
                   WHERE slotId = slots.id 
                   AND status != 'cancelled')
WHERE currentCount > maxCapacity;
```

### Edge Case 2: Phantom Tokens (Orphaned Records)

**Problem**: Token record exists but slot doesn't

**Solution**:
```sql
-- Detection
SELECT t.* FROM tokens t 
LEFT JOIN slots s ON t.slotId = s.id 
WHERE s.id IS NULL;

-- Fix: Archive orphaned tokens
UPDATE tokens 
SET status = 'archived' 
WHERE slotId NOT IN (SELECT id FROM slots);
```

### Edge Case 3: Duplicate Token Numbers

**Problem**: Two tokens with same tokenNumber

**Solution**:
```javascript
function generateUniqueTokenNumber(slotId) {
  const date = formatDate(new Date()); // 240131
  const baseNumber = `OPD-${date}`;
  
  // Get highest sequence for today
  const maxSequence = db.tokens
    .where('tokenNumber LIKE ?', `${baseNumber}-%`)
    .max('tokenNumber')
    .toNumber();
  
  return `${baseNumber}-${maxSequence + 1}`;
}
```

### Edge Case 4: Concurrent Token Allocation

**Problem**: Two tokens allocated simultaneously to same slot

**Solution**: Database transaction with row lock
```sql
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;

-- Lock the slot row
SELECT * FROM slots WHERE id = ? FOR UPDATE;

-- Check capacity
IF currentCount < maxCapacity THEN
  UPDATE slots SET currentCount = currentCount + 1
  INSERT INTO tokens (...)
END IF;

COMMIT;
```

### Edge Case 5: Doctor Availability Change During Allocation

**Problem**: Doctor becomes unavailable after token creation

**Solution**:
```javascript
async function allocateToken(patientId, doctorId, slotId, source) {
  // Pre-check
  if (!isAvailable(doctorId)) throw DoctorUnavailableError;
  
  // In transaction
  const token = await db.transaction(async (t) => {
    // Re-check availability (pessimistic lock)
    const doctor = await Doctor.findByPk(doctorId, { 
      lock: t.LOCK.UPDATE,
      transaction: t 
    });
    
    if (!doctor.isAvailable) {
      throw new DoctorUnavailableError();
    }
    
    return createToken(patientId, doctorId, slotId, source);
  });
  
  return token;
}
```

### Edge Case 6: No-show Impact on Pending Tokens

**Problem**: When patient no-shows, slot capacity should be freed for next patient

**Solution**:
```javascript
async function markNoShow(tokenId) {
  const token = await Token.findByPk(tokenId);
  
  // Mark current token as no-show
  token.status = 'no_show';
  await token.save();
  
  // Free up slot capacity
  const slot = await Slot.findByPk(token.slotId);
  slot.currentCount -= 1;
  await slot.save();
  
  // Get next waiting token
  const nextToken = await Token.findOne({
    where: {
      slotId: token.slotId,
      status: 'allocated',
      sequenceNumber: token.sequenceNumber + 1
    }
  });
  
  if (nextToken) {
    nextToken.status = 'in_consultation';
    await nextToken.save();
    // Notify next patient
    notifyPatient(nextToken.patientId, 'Your turn to consult');
  }
}
```

---

## Performance Considerations

### Database Indexing

```sql
-- For fast token lookup by slot
CREATE INDEX idx_tokens_slotId_status 
ON tokens(slotId, status);

-- For fast allocation queries
CREATE INDEX idx_slots_doctorId_date 
ON slots(doctorId, slotDate);

-- For dashboard queries
CREATE INDEX idx_tokens_createdAt 
ON tokens(createdAt DESC);

-- For patient history
CREATE INDEX idx_tokens_patientId 
ON tokens(patientId);
```

### Query Optimization

```javascript
// ❌ INEFFICIENT: N+1 query problem
const tokens = await Token.findAll({ where: { slotId } });
for (let token of tokens) {
  token.patient = await Patient.findByPk(token.patientId); // N queries
}

// ✅ EFFICIENT: Eager loading
const tokens = await Token.findAll({ 
  where: { slotId },
  include: [
    { model: Patient, attributes: ['name', 'phone'] }
  ]
});
```

### Caching Strategy

```javascript
// Cache slot occupancy (update every 30 seconds)
const SlotOccupancyCache = {
  get: (slotId) => redis.get(`slot:${slotId}:occupancy`),
  set: (slotId, occupancy) => 
    redis.setex(`slot:${slotId}:occupancy`, 30, occupancy)
};

// Cache doctor availability (update on change)
const DoctorAvailabilityCache = {
  get: (doctorId) => redis.get(`doctor:${doctorId}:available`),
  invalidate: (doctorId) => redis.del(`doctor:${doctorId}:available`)
};
```

### Batch Operations

```javascript
// ❌ SLOW: Loop and save
for (let token of tokens) {
  token.waitingTime += 15;
  await token.save(); // Many database round trips
}

// ✅ FAST: Batch update
await Token.update(
  { waitingTime: sequelize.literal('waitingTime + 15') },
  { where: { slotId }, transaction }
);
```

---

## Testing the Algorithm

### Unit Test Examples

```javascript
describe('TokenAllocationService', () => {
  describe('allocateToken', () => {
    it('should allocate to same slot if capacity available', async () => {
      const result = await service.allocateToken(
        'patient-1', 'doctor-1', 'slot-1', 'walk_in'
      );
      expect(result.slotId).toBe('slot-1');
      expect(result.status).toBe('allocated');
    });
    
    it('should reallocate to next slot if full', async () => {
      // Setup: Slot 1 is full
      await db.slots.update({ currentCount: 10 }, 
        { where: { id: 'slot-1' } });
      
      const result = await service.allocateToken(
        'patient-2', 'doctor-1', 'slot-1', 'walk_in'
      );
      expect(result.slotId).toBe('slot-2'); // Next available slot
      expect(result.isReallocated).toBe(true);
    });
    
    it('should handle emergency insertion correctly', async () => {
      const queue = await service.getSlotQueue('slot-1');
      const initialFirstToken = queue[0];
      
      const emergency = await service.insertEmergency(
        'emergency-patient', 'doctor-1', 'slot-1'
      );
      
      const newQueue = await service.getSlotQueue('slot-1');
      expect(newQueue[0].id).toBe(emergency.id); // Emergency at front
      expect(newQueue[1].id).toBe(initialFirstToken.id); // Moved back
    });
  });
});
```

---

**Algorithm Version:** 1.0.0  
**Last Updated:** January 31, 2024
