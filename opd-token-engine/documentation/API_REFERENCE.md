# OPD Token Allocation Engine - API Reference

## Complete API Endpoint Documentation

---

## 📋 Table of Contents

- [Authentication Endpoints](#authentication-endpoints)
- [Doctor Management](#doctor-management)
- [Slot Management](#slot-management)
- [Token Management](#token-management)
- [Patient Management](#patient-management)
- [Dashboard & Analytics](#dashboard--analytics)
- [Error Responses](#error-responses)
- [Request/Response Examples](#requestresponse-examples)

---

## 🔐 Authentication Endpoints

### Base URL: `/api/auth`

#### 1. User Registration
```http
POST /api/auth/register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@hospital.com",
  "password": "securePassword123",
  "role": "reception"  // Enum: admin, reception, doctor, staff
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "uuid-string",
    "name": "John Doe",
    "email": "john@hospital.com",
    "role": "reception",
    "createdAt": "2024-01-31T10:30:00Z"
  }
}

Error: 400 Bad Request
{
  "success": false,
  "error": "User with this email already exists"
}
```

#### 2. User Login
```http
POST /api/auth/login
Content-Type: application/json

Request Body:
{
  "email": "admin@hospital.com",
  "password": "admin123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-string",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": "admin"
  }
}

Error: 401 Unauthorized
{
  "success": false,
  "error": "Invalid email or password"
}
```

#### 3. Get Current User
```http
GET /api/auth/me
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "user": {
    "id": "uuid-string",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": "admin",
    "createdAt": "2024-01-01T08:00:00Z"
  }
}

Error: 401 Unauthorized
{
  "success": false,
  "error": "Invalid or expired token"
}
```

#### 4. User Logout
```http
POST /api/auth/logout
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "message": "Logout successful"
}
```

---

## 👨‍⚕️ Doctor Management

### Base URL: `/api/doctors`

#### 1. Create Doctor
```http
POST /api/doctors
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: admin

Request Body:
{
  "name": "Dr. Rajesh Kumar",
  "specialization": "General Medicine",
  "licenseNumber": "MED-2020-45678",
  "phone": "9876543210",
  "email": "rajesh.kumar@hospital.com"
}

Response: 201 Created
{
  "success": true,
  "message": "Doctor added successfully",
  "doctor": {
    "id": "uuid-string",
    "name": "Dr. Rajesh Kumar",
    "specialization": "General Medicine",
    "licenseNumber": "MED-2020-45678",
    "phone": "9876543210",
    "email": "rajesh.kumar@hospital.com",
    "availabilityStatus": "available",
    "createdAt": "2024-01-31T10:30:00Z"
  }
}

Error: 400 Bad Request
{
  "success": false,
  "error": "License number already exists"
}
```

#### 2. Get All Doctors
```http
GET /api/doctors
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- specialization: Filter by specialization (optional)
- status: Filter by availability status (optional)
- page: Page number (default: 1)
- limit: Items per page (default: 10)

Response: 200 OK
{
  "success": true,
  "count": 5,
  "doctors": [
    {
      "id": "uuid-string",
      "name": "Dr. Rajesh Kumar",
      "specialization": "General Medicine",
      "licenseNumber": "MED-2020-45678",
      "availabilityStatus": "available",
      "phone": "9876543210",
      "email": "rajesh.kumar@hospital.com"
    },
    ...
  ]
}
```

#### 3. Get Doctor by ID
```http
GET /api/doctors/{doctorId}
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "doctor": {
    "id": "uuid-string",
    "name": "Dr. Rajesh Kumar",
    "specialization": "General Medicine",
    "licenseNumber": "MED-2020-45678",
    "availabilityStatus": "available",
    "phone": "9876543210",
    "email": "rajesh.kumar@hospital.com",
    "createdAt": "2024-01-31T10:30:00Z",
    "updatedAt": "2024-01-31T10:30:00Z"
  }
}

Error: 404 Not Found
{
  "success": false,
  "error": "Doctor not found"
}
```

#### 4. Update Doctor
```http
PUT /api/doctors/{doctorId}
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: admin

Request Body (all fields optional):
{
  "name": "Dr. Rajesh Kumar",
  "specialization": "Cardiology",
  "phone": "9876543210",
  "availabilityStatus": "on_leave"  // Enum: available, on_leave, unavailable
}

Response: 200 OK
{
  "success": true,
  "message": "Doctor updated successfully",
  "doctor": {...updated doctor object...}
}
```

#### 5. Delete Doctor
```http
DELETE /api/doctors/{doctorId}
Authorization: Bearer {JWT_TOKEN}
Role Required: admin

Response: 200 OK
{
  "success": true,
  "message": "Doctor deleted successfully"
}

Error: 400 Bad Request
{
  "success": false,
  "error": "Cannot delete doctor with active slots"
}
```

---

## ⏰ Slot Management

### Base URL: `/api/slots`

#### 1. Create Slot
```http
POST /api/slots
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: admin

Request Body:
{
  "doctorId": "uuid-string",
  "slotDate": "2024-02-01",
  "startTime": "09:00",
  "endTime": "11:00",
  "maxCapacity": 10
}

Response: 201 Created
{
  "success": true,
  "message": "Slot created successfully",
  "slot": {
    "id": "uuid-string",
    "doctorId": "uuid-string",
    "slotDate": "2024-02-01",
    "startTime": "09:00",
    "endTime": "11:00",
    "maxCapacity": 10,
    "currentCount": 0,
    "status": "scheduled",
    "delayMinutes": 0,
    "createdAt": "2024-01-31T10:30:00Z"
  }
}

Error: 400 Bad Request
{
  "success": false,
  "error": "Invalid time range"
}
```

#### 2. Get All Slots
```http
GET /api/slots
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- doctorId: Filter by doctor (optional)
- date: Filter by date YYYY-MM-DD (optional)
- status: Filter by status: scheduled, in_progress, completed, cancelled (optional)
- occupancy: Filter by occupancy: available, almost_full, full (optional)

Response: 200 OK
{
  "success": true,
  "count": 12,
  "slots": [
    {
      "id": "uuid-string",
      "doctorId": "uuid-string",
      "doctorName": "Dr. Rajesh Kumar",
      "slotDate": "2024-01-31",
      "startTime": "09:00",
      "endTime": "11:00",
      "maxCapacity": 10,
      "currentCount": 7,
      "status": "in_progress",
      "delayMinutes": 5,
      "occupancy": "70%"
    },
    ...
  ]
}
```

#### 3. Get Slot Occupancy
```http
GET /api/slots/{slotId}/occupancy
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "occupancy": {
    "slotId": "uuid-string",
    "doctorName": "Dr. Rajesh Kumar",
    "slotDate": "2024-01-31",
    "startTime": "09:00",
    "endTime": "11:00",
    "maxCapacity": 10,
    "currentCount": 7,
    "availableCapacity": 3,
    "occupancyPercentage": 70,
    "isAvailable": true,
    "status": "in_progress",
    "delayMinutes": 5
  }
}
```

#### 4. Update Slot
```http
PUT /api/slots/{slotId}
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: admin

Request Body (all fields optional):
{
  "startTime": "09:30",
  "endTime": "11:30",
  "maxCapacity": 12,
  "status": "scheduled"  // Enum: scheduled, in_progress, completed, cancelled
}

Response: 200 OK
{
  "success": true,
  "message": "Slot updated successfully",
  "slot": {...updated slot object...}
}
```

#### 5. Delete Slot
```http
DELETE /api/slots/{slotId}
Authorization: Bearer {JWT_TOKEN}
Role Required: admin

Response: 200 OK
{
  "success": true,
  "message": "Slot deleted successfully"
}

Error: 400 Bad Request
{
  "success": false,
  "error": "Cannot delete slot with allocated tokens"
}
```

---

## 🎟️ Token Management

### Base URL: `/api/tokens`

#### 1. Create Token (Regular Allocation)
```http
POST /api/tokens
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: reception, admin

Request Body:
{
  "patientId": "uuid-string",
  "doctorId": "uuid-string",
  "slotId": "uuid-string",
  "source": "walk_in"  // Enum: walk_in, online_booking, paid_priority, follow_up
}

Response: 201 Created
{
  "success": true,
  "message": "Token allocated successfully",
  "token": {
    "id": "uuid-string",
    "tokenNumber": "OPD-240131-342",
    "patientId": "uuid-string",
    "doctorId": "uuid-string",
    "slotId": "uuid-string",
    "source": "walk_in",
    "priority": "walk_in",
    "status": "allocated",
    "sequenceNumber": 5,
    "estimatedWaitTime": 45,
    "isReallocated": false,
    "createdAt": "2024-01-31T10:30:00Z"
  }
}

Error: 400 Bad Request
{
  "success": false,
  "error": "Doctor not available on selected date"
}
```

#### 2. Get Token by ID
```http
GET /api/tokens/{tokenId}
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "token": {
    "id": "uuid-string",
    "tokenNumber": "OPD-240131-342",
    "patientId": "uuid-string",
    "patientName": "John Doe",
    "doctorId": "uuid-string",
    "doctorName": "Dr. Rajesh Kumar",
    "slotId": "uuid-string",
    "source": "walk_in",
    "priority": "walk_in",
    "status": "allocated",
    "sequenceNumber": 5,
    "waitingTime": 30,
    "createdAt": "2024-01-31T10:30:00Z"
  }
}
```

#### 3. Get Slot Queue (All Tokens in Slot)
```http
GET /api/tokens/slot/{slotId}/queue
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "queue": {
    "slotId": "uuid-string",
    "doctorName": "Dr. Rajesh Kumar",
    "slotDate": "2024-01-31",
    "slotTime": "09:00 - 11:00",
    "totalInSlot": 8,
    "queueLength": 8,
    "tokens": [
      {
        "sequence": 1,
        "tokenNumber": "OPD-240131-001",
        "patientName": "John Doe",
        "priority": "emergency",
        "source": "emergency",
        "status": "in_consultation"
      },
      {
        "sequence": 2,
        "tokenNumber": "OPD-240131-002",
        "patientName": "Jane Smith",
        "priority": "follow_up",
        "source": "follow_up",
        "status": "allocated"
      },
      ...
    ]
  }
}
```

#### 4. Insert Emergency Token
```http
POST /api/tokens/emergency/insert
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: reception, admin

Request Body:
{
  "patientName": "Emergency Patient",
  "patientPhone": "9999999999",
  "patientEmail": "emergency@example.com",
  "doctorId": "uuid-string",
  "slotId": "uuid-string"
}

Response: 201 Created
{
  "success": true,
  "message": "Emergency token inserted successfully",
  "token": {
    "id": "uuid-string",
    "tokenNumber": "OPD-240131-EMRG-001",
    "patientName": "Emergency Patient",
    "source": "emergency",
    "priority": "emergency",
    "status": "allocated",
    "sequenceNumber": 1,
    "message": "Emergency token placed at front of queue. 8 tokens reordered.",
    "createdAt": "2024-01-31T10:30:00Z"
  }
}
```

#### 5. Handle Doctor Delay
```http
POST /api/tokens/doctor/delay
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: admin, staff

Request Body:
{
  "doctorId": "uuid-string",
  "slotId": "uuid-string",
  "delayMinutes": 15
}

Response: 200 OK
{
  "success": true,
  "message": "Doctor delay registered successfully",
  "result": {
    "slotId": "uuid-string",
    "doctorId": "uuid-string",
    "delayMinutes": 15,
    "affectedTokens": 7,
    "updatedWaitingTimes": true,
    "notification": "7 waiting patients notified of 15 minute delay"
  }
}
```

#### 6. Cancel Token
```http
POST /api/tokens/{tokenId}/cancel
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: reception, admin

Request Body:
{
  "reason": "patient_request"  // Enum: patient_request, doctor_request, system_error
}

Response: 200 OK
{
  "success": true,
  "message": "Token cancelled successfully",
  "result": {
    "tokenId": "uuid-string",
    "status": "cancelled",
    "reason": "patient_request",
    "slotCapacityFreed": 1,
    "nextPatientNotified": true,
    "cancelledAt": "2024-01-31T10:45:00Z"
  }
}
```

#### 7. Mark No-Show
```http
POST /api/tokens/{tokenId}/no-show
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Role Required: reception, admin, doctor

Request Body:
{
  "reason": "patient_did_not_arrive"  // Optional
}

Response: 200 OK
{
  "success": true,
  "message": "Token marked as no-show",
  "result": {
    "tokenId": "uuid-string",
    "status": "no_show",
    "slotCapacityFreed": 1,
    "nextPatientCalled": true
  }
}
```

#### 8. Get Patient Tokens
```http
GET /api/tokens/patient/{patientId}
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "tokens": [
    {
      "id": "uuid-string",
      "tokenNumber": "OPD-240131-342",
      "doctorName": "Dr. Rajesh Kumar",
      "slotDate": "2024-01-31",
      "source": "walk_in",
      "priority": "walk_in",
      "status": "completed",
      "createdAt": "2024-01-31T10:30:00Z"
    },
    ...
  ]
}
```

---

## 👥 Patient Management

### Base URL: `/api/patients`

#### 1. Create Patient
```http
POST /api/patients
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "phone": "9876543210",
  "email": "john@example.com",
  "ageGroup": "25-35",  // Enum: <15, 15-25, 25-35, 35-50, >50
  "gender": "male",      // Enum: male, female, other
  "address": "123 Main Street, City",
  "medicalHistory": "Diabetes, Hypertension"
}

Response: 201 Created
{
  "success": true,
  "message": "Patient registered successfully",
  "patient": {
    "id": "uuid-string",
    "name": "John Doe",
    "phone": "9876543210",
    "email": "john@example.com",
    "ageGroup": "25-35",
    "gender": "male",
    "address": "123 Main Street, City",
    "medicalHistory": "Diabetes, Hypertension",
    "registeredOn": "2024-01-31T10:30:00Z"
  }
}
```

#### 2. Get All Patients
```http
GET /api/patients
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- ageGroup: Filter by age group (optional)
- gender: Filter by gender (optional)
- page: Page number (default: 1)
- limit: Items per page (default: 10)

Response: 200 OK
{
  "success": true,
  "count": 45,
  "patients": [...]
}
```

#### 3. Get Patient by ID
```http
GET /api/patients/{patientId}
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "patient": {...}
}
```

#### 4. Update Patient
```http
PUT /api/patients/{patientId}
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json

Request Body (all fields optional):
{
  "phone": "9876543210",
  "address": "456 New Address",
  "medicalHistory": "Diabetes, Hypertension, Asthma"
}

Response: 200 OK
{
  "success": true,
  "message": "Patient updated successfully",
  "patient": {...}
}
```

---

## 📊 Dashboard & Analytics

### Base URL: `/api/dashboard`

#### 1. Get System Summary
```http
GET /api/dashboard/summary
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- date: Filter by date YYYY-MM-DD (optional, defaults to today)

Response: 200 OK
{
  "success": true,
  "summary": {
    "date": "2024-01-31",
    "totalDoctors": 5,
    "totalSlots": 12,
    "totalCapacity": 120,
    "totalTokens": 85,
    "completedTokens": 40,
    "pendingTokens": 35,
    "cancelledTokens": 8,
    "noShowTokens": 2,
    "totalOccupancy": 85,
    "occupancyPercentage": 70.8
  }
}
```

#### 2. Get Slot Status
```http
GET /api/dashboard/slots
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- date: YYYY-MM-DD (optional)

Response: 200 OK
{
  "success": true,
  "slots": [
    {
      "id": "uuid-string",
      "doctorName": "Dr. Rajesh Kumar",
      "startTime": "09:00",
      "endTime": "11:00",
      "maxCapacity": 10,
      "currentCount": 7,
      "occupancy": "70%",
      "status": "in_progress",
      "delayMinutes": 5
    },
    ...
  ]
}
```

#### 3. Get Queue Status
```http
GET /api/dashboard/queue/{slotId}
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "queue": {
    "slotId": "uuid-string",
    "doctorName": "Dr. Rajesh Kumar",
    "queueLength": 8,
    "averageWaitTime": 25,
    "longestWaitTime": 45,
    "tokens": [...]
  }
}
```

#### 4. Get Doctor Load
```http
GET /api/dashboard/doctor-load/{doctorId}
Authorization: Bearer {JWT_TOKEN}

Query Parameters:
- date: YYYY-MM-DD (optional)

Response: 200 OK
{
  "success": true,
  "doctorLoad": {
    "doctorId": "uuid-string",
    "doctorName": "Dr. Rajesh Kumar",
    "totalSlots": 3,
    "totalTokens": 25,
    "completedTokens": 15,
    "pendingTokens": 10,
    "averageLoadPerSlot": 8.3,
    "busyPercentage": 83
  }
}
```

#### 5. Get System Statistics
```http
GET /api/dashboard/statistics
Authorization: Bearer {JWT_TOKEN}

Response: 200 OK
{
  "success": true,
  "statistics": {
    "totalDoctors": 5,
    "totalPatients": 150,
    "totalSlots": 60,
    "totalTokens": 450,
    "tokensBySource": {
      "walk_in": 180,
      "online_booking": 150,
      "paid_priority": 80,
      "follow_up": 40
    },
    "tokensByPriority": {
      "emergency": 5,
      "paid_priority": 80,
      "follow_up": 40,
      "online": 150,
      "walk_in": 180
    },
    "tokensByStatus": {
      "completed": 250,
      "allocated": 150,
      "cancelled": 35,
      "no_show": 15
    }
  }
}
```

---

## ❌ Error Responses

### Standard Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "statusCode": 400,
  "timestamp": "2024-01-31T10:30:00Z"
}
```

### Common HTTP Status Codes

| Status | Meaning | Common Cause |
|--------|---------|--------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input or validation failed |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | User lacks permission for action |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Resource already exists or conflicting state |
| 500 | Server Error | Unexpected server error |

### Example Error Responses

**Validation Error (400)**
```json
{
  "success": false,
  "error": "Validation failed",
  "statusCode": 400,
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

**Authorization Error (401)**
```json
{
  "success": false,
  "error": "Invalid or expired token",
  "statusCode": 401,
  "message": "Please login again"
}
```

**Permission Error (403)**
```json
{
  "success": false,
  "error": "Access denied",
  "statusCode": 403,
  "message": "Only admin users can perform this action"
}
```

---

## 📝 Request/Response Examples

### Complete Workflow: From Patient Registration to Token Allocation

**Step 1: Register Patient**
```bash
curl -X POST http://localhost:5000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "9876543210",
    "email": "john@example.com",
    "ageGroup": "25-35",
    "gender": "male",
    "address": "123 Main Street"
  }'
```

**Step 2: Get Available Slots**
```bash
curl -X GET "http://localhost:5000/api/slots?date=2024-01-31" \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

**Step 3: Allocate Token**
```bash
curl -X POST http://localhost:5000/api/tokens \
  -H "Authorization: Bearer {JWT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "doctorId": "doctor-uuid",
    "slotId": "slot-uuid",
    "source": "walk_in"
  }'
```

**Step 4: Check Queue Status**
```bash
curl -X GET "http://localhost:5000/api/tokens/slot/{slotId}/queue" \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

---

**API Version:** 1.0.0  
**Last Updated:** January 31, 2024
