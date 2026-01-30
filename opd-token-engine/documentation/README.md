# OPD Token Allocation Engine

## 🏥 Hospital OPD Token Management System

A full-stack web application for intelligent hospital OPD token management with elastic capacity handling, dynamic allocation, and real-world scenario simulation.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Installation & Setup](#installation--setup)
5. [API Documentation](#api-documentation)
6. [Token Allocation Algorithm](#token-allocation-algorithm)
7. [Edge Case Handling](#edge-case-handling)
8. [Usage Examples](#usage-examples)
9. [Testing & Simulation](#testing--simulation)
10. [Project Structure](#project-structure)
11. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

The **OPD Token Allocation Engine** is a comprehensive solution for managing patient token allocation in hospital outpatient departments (OPD). It dynamically allocates tokens based on:

- **Token Sources**: Online booking, walk-in, paid priority, follow-up, emergency
- **Dynamic Reallocation**: Handles delays, cancellations, no-shows, and overflows
- **Priority System**: Emergency > Paid Priority > Follow-up > Online > Walk-in
- **Real-time Synchronization**: Live queue updates and slot occupancy tracking

---

## ✨ Key Features

### 1. **Doctor & Slot Management**
- Add/update/delete doctors with specializations
- Define OPD time slots with capacity limits
- Track doctor availability and load

### 2. **Token Management**
- Create tokens from multiple sources
- Automatic priority-based allocation
- Token cancellation and no-show tracking
- Reallocation on overflow

### 3. **Emergency Handling**
- Emergency patient insertion with highest priority
- Automatic queue reordering
- Dedicated emergency APIs

### 4. **Real-time Dashboard**
- Live slot occupancy tracking
- Doctor load monitoring
- Queue status visualization
- System-wide statistics

### 5. **Role-Based Access Control**
- **Admin**: Full system control, doctor/slot management
- **Reception**: Token generation, patient registration, emergency insertion
- **Doctor**: View assigned slots and tokens (future enhancement)
- **Staff**: Monitor operations, handle delays

### 6. **Simulation Module**
- Simulate complete OPD day scenarios
- Handle delays, cancellations, emergencies
- Generate realistic test data
- Performance testing capabilities

---

## 🛠 Tech Stack

### Backend
- **Node.js** + **Express.js** - REST API server
- **PostgreSQL** - Relational database
- **Sequelize** - ORM for database operations
- **JWT** - Authentication & authorization
- **Winston** - Logging
- **Morgan** - HTTP request logging

### Frontend
- **React 18** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Chart.js** - Data visualization (future enhancement)
- **CSS3** - Responsive styling

### DevOps
- **Docker** - Containerization (optional)
- **.env** - Environment configuration
- **ESLint** - Code quality (future enhancement)

---

## 📦 Installation & Setup

### Prerequisites
- Node.js >= 14.x
- PostgreSQL >= 12.x
- npm or yarn

### Backend Setup

1. **Clone and navigate to backend directory**
   ```bash
   cd opd-token-engine/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=opd_token_engine
   DB_USER=postgres
   DB_PASSWORD=your_password
   
   PORT=5000
   JWT_SECRET=your_secure_secret_key
   HOSPITAL_NAME=City Hospital OPD
   ```

4. **Create PostgreSQL database**
   ```bash
   createdb opd_token_engine
   ```

5. **Seed sample data**
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd opd-token-engine/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```
   Frontend opens on `http://localhost:3000`

---

## � Deployment

### Option 1: Docker Compose (Production-ready)
The easiest way to deploy the entire stack (Database, Backend, Frontend) is using Docker Compose.

1. **Prerequisites**: Ensure Docker and Docker Compose are installed.
2. **Build and Start**:
   ```bash
   # From the root directory (opd-token-engine)
   docker-compose up --build -d
   ```
3. **Initialize Database**:
   ```bash
   # Run seeding script manually for first-time setup
   cd backend
   npm run seed
   ```
4. **Access**:
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:5000`

### Option 2: Azure Deployment (Cloud)
To deploy to Azure, you can use the Azure Container Apps or App Service.

1. **Prepare Image**: Build and push Docker images to Azure Container Registry (ACR).
2. **Deploy Backend**: 
   - Use Azure App Service for Containers.
   - Configure Environment Variables (DB_HOST, etc.).
3. **Deploy Database**: Use Azure Database for PostgreSQL (Flexible Server).
4. **Deploy Frontend**: Use Azure Static Web Apps or App Service.

---

## �🔌 API Documentation

### Authentication APIs

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@hospital.com",
  "password": "admin123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": "admin"
  }
}
```

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "New User",
  "email": "newuser@hospital.com",
  "password": "password123",
  "role": "reception"
}

Response: 201 Created
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "user": {...}
}
```

---

### Doctor APIs

#### Add Doctor (Admin only)
```http
POST /api/doctors
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Dr. Rajesh Kumar",
  "specialization": "General Medicine",
  "licenseNumber": "LIC-12345",
  "phone": "9876543210",
  "email": "doctor@hospital.com"
}

Response: 201 Created
```

#### Get All Doctors
```http
GET /api/doctors

Response: 200 OK
{
  "success": true,
  "count": 5,
  "doctors": [...]
}
```

#### Get Doctor by ID
```http
GET /api/doctors/{doctorId}

Response: 200 OK
```

#### Update Doctor
```http
PUT /api/doctors/{doctorId}
Authorization: Bearer {token}

{
  "availabilityStatus": "on_leave"
}

Response: 200 OK
```

---

### Slot APIs

#### Create Slot (Admin only)
```http
POST /api/slots
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": "uuid",
  "slotDate": "2024-01-31",
  "startTime": "09:00",
  "endTime": "11:00",
  "maxCapacity": 10
}

Response: 201 Created
```

#### Get All Slots
```http
GET /api/slots?doctorId=uuid&date=2024-01-31&status=scheduled

Response: 200 OK
```

#### Get Slot Occupancy
```http
GET /api/slots/{slotId}/occupancy

Response: 200 OK
{
  "success": true,
  "slotId": "uuid",
  "maxCapacity": 10,
  "currentCount": 7,
  "occupancy": "70%",
  "isAvailable": true
}
```

---

### Token APIs

#### Create Token
```http
POST /api/tokens
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": "uuid",
  "doctorId": "uuid",
  "slotId": "uuid",
  "source": "walk_in"
}

Response: 201 Created
{
  "success": true,
  "token": {
    "id": "uuid",
    "tokenNumber": "OPD-2401-342",
    "source": "walk_in",
    "priority": "walk_in",
    "status": "allocated",
    "sequenceNumber": 5
  }
}
```

#### Get Slot Queue
```http
GET /api/tokens/slot/{slotId}/queue
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "slotId": "uuid",
  "doctor": "Dr. Rajesh Kumar",
  "queueLength": 8,
  "tokens": [
    {
      "id": "uuid",
      "tokenNumber": "OPD-2401-100",
      "patientName": "John Doe",
      "priority": "emergency",
      "sequenceNumber": 1,
      "status": "in_consultation"
    },
    ...
  ]
}
```

#### Insert Emergency Token
```http
POST /api/tokens/emergency/insert
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientName": "Emergency Patient",
  "patientPhone": "9999999999",
  "doctorId": "uuid",
  "slotId": "uuid"
}

Response: 201 Created
```

#### Handle Doctor Delay
```http
POST /api/tokens/doctor/delay
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": "uuid",
  "slotId": "uuid",
  "delayMinutes": 15
}

Response: 200 OK
{
  "success": true,
  "result": {
    "delayMinutes": 15,
    "affectedTokens": 7
  }
}
```

#### Cancel Token
```http
POST /api/tokens/{tokenId}/cancel
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "patient_request"
}

Response: 200 OK
```

#### Mark No-Show
```http
POST /api/tokens/{tokenId}/no-show
Authorization: Bearer {token}

Response: 200 OK
```

---

### Dashboard APIs

#### Get Dashboard Summary
```http
GET /api/dashboard/summary?date=2024-01-31
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "summary": {
    "totalSlots": 12,
    "totalDoctors": 3,
    "totalTokens": 85,
    "completedTokens": 40,
    "pendingTokens": 35,
    "cancelledTokens": 10,
    "totalCapacity": 120,
    "totalOccupancy": 85,
    "occupancyPercentage": 71
  }
}
```

#### Get Slot Status
```http
GET /api/dashboard/slots?date=2024-01-31
Authorization: Bearer {token}

Response: 200 OK
```

#### Get Queue Status
```http
GET /api/dashboard/queue/{slotId}
Authorization: Bearer {token}

Response: 200 OK
```

#### Get Doctor Load
```http
GET /api/dashboard/doctor-load/{doctorId}?date=2024-01-31
Authorization: Bearer {token}

Response: 200 OK
```

#### Get System Statistics
```http
GET /api/dashboard/statistics
Authorization: Bearer {token}

Response: 200 OK
{
  "success": true,
  "statistics": {
    "totalDoctors": 5,
    "totalPatients": 150,
    "totalSlots": 60,
    "totalTokens": 450,
    "tokensBySource": {
      "online_booking": 150,
      "walk_in": 120,
      "priority": 80,
      "follow_up": 100
    },
    "tokensByPriority": {...},
    "tokensByStatus": {...}
  }
}
```

---

## 🧠 Token Allocation Algorithm

### Core Allocation Logic

```javascript
// Priority Hierarchy
PRIORITY_ORDER = {
  'emergency': 1,
  'paid_priority': 2,
  'follow_up': 3,
  'online': 4,
  'walk_in': 5
}
```

### Allocation Process

1. **Token Creation**
   - Validate patient and doctor exist
   - Map source to priority level
   - Assign unique token number

2. **Slot Capacity Check**
   ```
   IF current_count < max_capacity
     → Allocate to current slot
   ELSE
     → Find next available slot
     → Allocate recursively
   ```

3. **Overflow Handling**
   - When slot is full:
     - Find next chronological slot for same doctor
     - Check if that slot has capacity
     - Recursively check subsequent slots
     - Mark token as reallocated

4. **Priority Reordering**
   - When higher priority token arrives:
     - Insert at appropriate position
     - Shift sequence numbers
     - Update waiting times

### Example Algorithm Flow

```
TOKEN ARRIVES (Source: walk_in, Priority: 5)
  ↓
[Slot 1] Capacity: 10, Current: 10 (FULL)
  ↓
Try [Slot 2] Capacity: 10, Current: 8
  ↓
✓ ALLOCATE to Slot 2, Sequence: 9
```

### Emergency Insertion

```
EMERGENCY TOKEN ARRIVES
  ↓
[Slot] Current Queue: [5, 3, 7, 2]
  ↓
INSERT AT FRONT (Sequence: 1)
  ↓
New Queue: [EMERGENCY(1), 5, 3, 7, 2]
Update sequences: [E(1), 5(2), 3(3), 7(4), 2(5)]
```

---

## ⚠️ Edge Case Handling

### 1. **Doctor Delay**
```
DELAY DETECTED: 15 minutes
  ↓
UPDATE slot.delayMinutes = 15
UPDATE slot.status = 'in_progress'
  ↓
FOR EACH pending token IN slot:
  RECALCULATE waiting_time += 15
```

### 2. **Patient Cancellation**
```
CANCEL TOKEN
  ↓
token.status = 'cancelled'
slot.currentCount--
  ↓
RE-SORT remaining tokens by priority
UPDATE sequence numbers
```

### 3. **No-Show Detection**
```
PATIENT NOT ARRIVED (after delay)
  ↓
token.status = 'no_show'
slot.currentCount--
  ↓
NEXT in queue moves to in_consultation
```

### 4. **Slot Overflow**
```
New token arrives BUT all slots full
  ↓
1. Try next chronological slot
2. If full, try next
3. If all doctor slots full
   → token.status = 'pending'
   → Admin notification
```

### 5. **System Restart Recovery**
```
ON SERVER RESTART:
  ↓
LOAD all pending tokens
REBUILD queue based on:
  - Created timestamp
  - Priority level
  - Current slot allocation
  ↓
RESUME allocation process
```

---

## 📖 Usage Examples

### Scenario 1: Regular Walk-in Patient

```bash
1. Patient arrives at reception
2. Reception creates patient record
   POST /api/patients
   
3. Reception generates token
   POST /api/tokens
   {
     "patientId": "uuid",
     "doctorId": "uuid",
     "slotId": "uuid",
     "source": "walk_in"
   }
   
4. Token allocated to next available slot
5. Patient sees token number and queue position
6. Waits for call
```

### Scenario 2: Emergency Patient

```bash
1. Emergency patient arrives
2. Reception immediately calls
   POST /api/tokens/emergency/insert
   {
     "patientName": "Critical Patient",
     "patientPhone": "9999999999",
     "doctorId": "uuid",
     "slotId": "uuid"
   }
   
3. Token assigned with HIGHEST priority
4. Inserted at front of queue
5. Other tokens' sequence numbers updated
6. Emergency patient called immediately
```

### Scenario 3: Doctor Delay

```bash
1. Doctor delayed by 15 minutes
2. Staff calls API
   POST /api/tokens/doctor/delay
   {
     "doctorId": "uuid",
     "slotId": "uuid",
     "delayMinutes": 15
   }
   
3. Slot marked as 'in_progress' with delay
4. All waiting tokens' waiting times recalculated
5. Dashboard updated in real-time
6. Patients see updated wait estimates
```

### Scenario 4: Patient Cancellation

```bash
1. Patient calls to cancel
2. Reception calls API
   POST /api/tokens/{tokenId}/cancel
   {
     "reason": "patient_request"
   }
   
3. Token marked as 'cancelled'
4. Slot capacity decreased
5. Next patient called immediately
6. Sequence numbers reassigned
```

---

## 🧪 Testing & Simulation

### Run Seed Data

```bash
cd backend
npm run seed
```

This creates:
- 5 sample doctors with specializations
- 20 OPD slots for today
- 15 sample patients
- 30 sample tokens

### Run OPD Day Simulation

```bash
npm run simulate
```

This simulates:
- ✓ 12 online booking tokens
- ✓ 8 walk-in tokens
- ✓ 1 doctor delay (15 minutes)
- ✓ 1 emergency insertion
- ✓ 5 follow-up tokens
- ✓ No-show simulation
- ✓ Patient cancellations
- ✓ 6 afternoon walk-ins

**Simulation Output:**
```
[09:30:45] 🏥 === OPD DAY SIMULATION STARTED ===
[09:30:45] ⏰ Simulating one complete OPD day with realistic scenarios
[09:31:00] 👨‍⚕️ Available Doctors: 3
[09:31:00] ⏰ Available Slots: 12
[09:31:15] 📱 === PHASE 1: ONLINE BOOKING ===
[09:31:15] Generating 12 online booking tokens...
[09:31:15] ✓ Generated 12 online booking tokens
...
[14:32:00] ✅ === SIMULATION COMPLETED ===
[14:32:00] 📊 === FINAL REPORT ===
[14:32:00] Total Tokens Created: 38
[14:32:00] Doctor Delays Handled: 1
[14:32:00] Emergency Cases: 1
```

### Test APIs with cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"admin123"}'

# Get all doctors
curl -X GET http://localhost:5000/api/doctors

# Get dashboard summary
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📁 Project Structure

```
opd-token-engine/
├── backend/
│   ├── src/
│   │   ├── server.js                 # Main Express app
│   │   ├── config/
│   │   │   └── database.js           # Database setup
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── doctorController.js
│   │   │   ├── slotController.js
│   │   │   ├── tokenController.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Doctor.js
│   │   │   ├── Slot.js
│   │   │   ├── Patient.js
│   │   │   ├── Token.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── doctorRoutes.js
│   │   │   ├── slotRoutes.js
│   │   │   ├── tokenRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   ├── services/
│   │   │   └── TokenAllocationService.js  # Core algorithm
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validation.js
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   ├── jwt.js
│   │   │   └── password.js
│   │   └── simulation/
│   │       └── simulate.js
│   ├── seeds/
│   │   └── seedDatabase.js
│   ├── logs/                         # Log files
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── components/
│   │   │   ├── Header.js
│   │   │   └── StatCard.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── ReceptionPanel.js
│   │   │   └── AdminPanel.js
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── services/
│   │   │   └── api.js
│   │   └── styles/
│   │       ├── global.css
│   │       ├── header.css
│   │       ├── login.css
│   │       ├── dashboard.css
│   │       ├── reception.css
│   │       ├── admin.css
│   │       └── cards.css
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .gitignore
│
└── documentation/
    └── README.md (this file)
```

---

## 🐛 Troubleshooting

### Issue: Database Connection Failed

**Error:** `✗ Unable to connect to the database`

**Solution:**
1. Verify PostgreSQL is running
2. Check credentials in `.env`
3. Ensure database exists: `createdb opd_token_engine`
4. Test connection:
   ```bash
   psql -h localhost -U postgres -d opd_token_engine
   ```

### Issue: JWT Token Invalid

**Error:** `Invalid or expired token`

**Solution:**
1. Ensure `JWT_SECRET` in `.env` matches
2. Check token hasn't expired (default: 7 days)
3. Clear localStorage and re-login
4. Check `Authorization` header format: `Bearer {token}`

### Issue: Slot Allocation Fails

**Error:** `Error allocating token: ...`

**Solution:**
1. Verify doctor exists
2. Verify slot exists and is not deleted
3. Check slot date is current or future
4. Ensure slot has capacity or allocation to next slot is possible
5. Check transaction logs: `tail logs/error.log`

### Issue: React App Won't Start

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
```bash
# Kill process on port 3000
lsof -i :3000          # macOS/Linux
netstat -ano | findstr :3000  # Windows
kill -9 <PID>
```

### Issue: CORS Error

**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
1. Ensure backend is running on port 5000
2. Check `proxy` in frontend `package.json`: `"proxy": "http://localhost:5000"`
3. Verify backend has CORS enabled (it should by default)

---

## 📞 Support & Contact

For issues, questions, or suggestions:
- Check logs: `backend/logs/error.log` and `backend/logs/combined.log`
- Review API documentation above
- Test with provided seed data
- Check database state: `SELECT * FROM tokens;`

---

## 📄 License

MIT License - Feel free to use this project for your needs.

---

## 🎓 Learning Resources

- **Express.js**: https://expressjs.com
- **React**: https://react.dev
- **Sequelize ORM**: https://sequelize.org
- **PostgreSQL**: https://www.postgresql.org
- **JWT Auth**: https://jwt.io

---

**Last Updated:** January 30, 2026
**Version:** 1.0.0

---

## 🚀 Future Enhancements

- [ ] Real-time notifications (WebSocket)
- [ ] SMS/Email notifications
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reporting
- [ ] Integration with EHR systems
- [ ] Video consultation support
- [ ] Payment gateway integration
- [ ] Multi-hospital support
- [ ] AI-powered predictions
- [ ] Appointment scheduling

