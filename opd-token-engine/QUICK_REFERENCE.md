# OPD Token Allocation Engine - Quick Reference Guide

## ⚡ Quick Access

### 🚀 Getting Started (5-10 minutes)
```bash
# Backend Setup
cd backend
npm install
npm run seed  # Creates sample data
npm run dev   # Start on http://localhost:5000

# Frontend Setup (new terminal)
cd frontend
npm install
npm start     # Opens http://localhost:3000

# Login Credentials
Email: admin@hospital.com
Password: admin123
```

---

## 📚 Documentation Map

| Need Help With | Document | Section |
|---|---|---|
| What is this system? | README.md | Overview |
| How do I set it up? | DEPLOYMENT.md | Quick Start |
| How do APIs work? | API_REFERENCE.md | Any endpoint |
| How does allocation work? | ALGORITHM.md | Core Allocation Process |
| System overview | PROJECT_SUMMARY.md | Architecture |
| Where do I start? | INDEX.md | Learning Paths |

---

## 🔑 Core Features (One-Liners)

| Feature | What It Does |
|---|---|
| **Token Allocation** | Assigns patients to doctor slots with intelligent prioritization |
| **Priority System** | Emergency (1) → Paid (2) → Follow-up (3) → Online (4) → Walk-in (5) |
| **Capacity Management** | Prevents overbooking by reallocating to next available slots |
| **Emergency Handling** | Places emergency patients first in queue |
| **Delay Management** | Updates all waiting patients when doctor is late |
| **Real-time Dashboard** | Shows live slot occupancy and system status |
| **Role-based Access** | Different permissions for Admin, Reception, Doctor, Staff |

---

## 🔌 API Endpoints Cheat Sheet

### Authentication
```
POST   /api/auth/login          Login user, get JWT token
POST   /api/auth/register       Create new user account
GET    /api/auth/me             Get current user info
POST   /api/auth/logout         Logout user
```

### Doctors
```
POST   /api/doctors             Add new doctor
GET    /api/doctors             Get all doctors
GET    /api/doctors/{id}        Get doctor by ID
PUT    /api/doctors/{id}        Update doctor info
DELETE /api/doctors/{id}        Delete doctor
```

### Slots
```
POST   /api/slots               Create new slot
GET    /api/slots               Get all slots (filterable)
GET    /api/slots/{id}          Get slot by ID
GET    /api/slots/{id}/occupancy Get occupancy info
PUT    /api/slots/{id}          Update slot
DELETE /api/slots/{id}          Delete slot
```

### Tokens
```
POST   /api/tokens              Create/allocate token
GET    /api/tokens/{id}         Get token by ID
GET    /api/tokens/patient/{id} Get patient's tokens
GET    /api/tokens/slot/{id}/queue Get all tokens in slot
POST   /api/tokens/emergency/insert Insert emergency token
POST   /api/tokens/{id}/cancel  Cancel token
POST   /api/tokens/{id}/no-show Mark token as no-show
POST   /api/tokens/doctor/delay Handle doctor delay
```

### Patients
```
POST   /api/patients            Register new patient
GET    /api/patients            Get all patients
GET    /api/patients/{id}       Get patient by ID
PUT    /api/patients/{id}       Update patient info
```

### Dashboard
```
GET    /api/dashboard/summary          Get daily summary
GET    /api/dashboard/slots            Get all slot status
GET    /api/dashboard/queue/{slotId}   Get queue status
GET    /api/dashboard/doctor-load/{id} Get doctor's load
GET    /api/dashboard/statistics       Get system stats
```

---

## 💾 Database Models

### Users
```json
{
  "id": "uuid",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "role": "admin|reception|doctor|staff"
}
```

### Doctors
```json
{
  "id": "uuid",
  "name": "string",
  "specialization": "string",
  "licenseNumber": "string (unique)",
  "phone": "string",
  "email": "string",
  "availabilityStatus": "available|on_leave|unavailable"
}
```

### Slots
```json
{
  "id": "uuid",
  "doctorId": "uuid",
  "slotDate": "YYYY-MM-DD",
  "startTime": "HH:MM",
  "endTime": "HH:MM",
  "maxCapacity": "integer",
  "currentCount": "integer",
  "status": "scheduled|in_progress|completed|cancelled",
  "delayMinutes": "integer"
}
```

### Tokens
```json
{
  "id": "uuid",
  "tokenNumber": "OPD-240131-342",
  "patientId": "uuid",
  "doctorId": "uuid",
  "slotId": "uuid",
  "source": "walk_in|online_booking|paid_priority|follow_up|emergency",
  "priority": "1-5 (1=highest)",
  "status": "allocated|in_consultation|completed|cancelled|no_show",
  "sequenceNumber": "integer",
  "waitingTime": "integer (minutes)",
  "isReallocated": "boolean"
}
```

### Patients
```json
{
  "id": "uuid",
  "name": "string",
  "phone": "string",
  "email": "string",
  "ageGroup": "<15|15-25|25-35|35-50|>50",
  "gender": "male|female|other",
  "address": "string",
  "medicalHistory": "string"
}
```

---

## 🔐 Authentication

### Get JWT Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@hospital.com",
    "password": "admin123"
  }'
```

### Response
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": "admin"
  }
}
```

### Use Token in Requests
```bash
curl -X GET http://localhost:5000/api/doctors \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

## 🎯 Common Tasks

### Create a New Token (Walk-in Patient)
```bash
# 1. Get token first (see above)
# 2. Create token
curl -X POST http://localhost:5000/api/tokens \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "uuid",
    "doctorId": "uuid",
    "slotId": "uuid",
    "source": "walk_in"
  }'
```

### Insert Emergency Token
```bash
curl -X POST http://localhost:5000/api/tokens/emergency/insert \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "Emergency Patient",
    "patientPhone": "9999999999",
    "doctorId": "uuid",
    "slotId": "uuid"
  }'
```

### Handle Doctor Delay
```bash
curl -X POST http://localhost:5000/api/tokens/doctor/delay \
  -H "Authorization: Bearer {TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": "uuid",
    "slotId": "uuid",
    "delayMinutes": 15
  }'
```

### Get Queue for a Slot
```bash
curl -X GET "http://localhost:5000/api/tokens/slot/{slotId}/queue" \
  -H "Authorization: Bearer {TOKEN}"
```

---

## 🧪 Testing

### Run Sample Data Seeding
```bash
cd backend
npm run seed
# Creates: 5 doctors, 20 slots, 15 patients, 30 tokens
```

### Run OPD Day Simulation
```bash
cd backend
npm run simulate
# Simulates 8-phase realistic hospital day
# Shows: allocations, delays, emergencies, cancellations
```

### API Testing Tools
- **Command Line**: Use curl (examples above)
- **Postman**: Import API collection
- **Browser**: Use frontend UI
- **Insomnia**: REST client with auth support

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---|---|
| **Connection refused on 5000** | Backend not running: `npm run dev` |
| **CORS error** | Frontend proxy not configured, check package.json |
| **JWT invalid** | Token expired, re-login with correct credentials |
| **Database error** | PostgreSQL not running: `brew services start postgresql` |
| **Port already in use** | Kill process: `lsof -i :5000 \| grep node \| awk '{print $2}' \| xargs kill` |
| **npm install fails** | Use: `npm install --legacy-peer-deps` |

---

## 📊 Priority Levels Explained

```
Priority 1 (Emergency)
  ├─ Life-threatening condition
  ├─ Immediate attention needed
  └─ Inserted at FRONT of queue

Priority 2 (Paid Priority)
  ├─ Premium paying patient
  ├─ Pre-booked premium service
  └─ High priority but not emergency

Priority 3 (Follow-up)
  ├─ Scheduled appointment
  ├─ Continuing treatment
  └─ Medium priority

Priority 4 (Online)
  ├─ Pre-registered online
  ├─ Expected arrival time known
  └─ Standard priority

Priority 5 (Walk-in)
  ├─ Unscheduled arrival
  ├─ No prior booking
  └─ Lowest priority (but still fair)
```

---

## 🎓 Algorithm Summary

### Token Allocation Flow
```
Input: Patient, Doctor, Slot, Source
  ↓
Validate inputs
  ↓
Map source to priority level (1-5)
  ↓
Check slot capacity
  ├─ Has space? → Allocate to this slot
  └─ Full? → Find next available slot
  ↓
Generate unique token number
  ↓
Assign sequence number
  ↓
Save to database
  ↓
Return token to patient
```

### Priority Sorting
```
Tokens in Queue (before sorting):
  Token A: Priority 4
  Token B: Priority 1 ← Emergency
  Token C: Priority 4

After sorting by priority:
  Token B: Priority 1 ← Emergency (FIRST)
  Token A: Priority 4
  Token C: Priority 4
```

### Emergency Insertion
```
Queue before: [1, 2, 3, 4]
Insert EMERGENCY
Queue after: [EMRG, 1, 2, 3, 4]
Sequence:    [  1,   2, 3, 4, 5]
```

---

## 🚀 Environment Variables

### Essential .env Variables
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=opd_token_engine
DB_USER=opd_user
DB_PASSWORD=your_password

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

# Hospital
HOSPITAL_NAME=City Hospital
```

### Full .env Template
See: `backend/.env.example`

---

## 📈 Performance Tips

### Database
- ✅ Use indexed queries for speed
- ✅ Batch updates for bulk operations
- ✅ Connection pooling enabled
- ✅ Avoid N+1 query problems

### Frontend
- ✅ 30-second dashboard refresh
- ✅ Cache authentication state
- ✅ Lazy load components
- ✅ Compress bundle

### API
- ✅ JWT caching on client
- ✅ Response compression
- ✅ Query pagination
- ✅ Error handling

---

## 📞 Common Contact Points

### Departments
| Department | Role | Email |
|---|---|---|
| Admin | System management | admin@hospital.com |
| Reception | Token generation | reception@hospital.com |
| Doctor | View consultations | doctor@hospital.com |
| Staff | Operational support | staff@hospital.com |

### Demo Accounts (Pre-seeded)
- Email: `admin@hospital.com`, Pass: `admin123`
- Email: `reception@hospital.com`, Pass: `reception123`

---

## 🔗 File Locations

| Component | Location |
|---|---|
| Backend server | `backend/src/server.js` |
| Token service | `backend/src/services/TokenAllocationService.js` |
| Database models | `backend/src/models/` |
| API routes | `backend/src/routes/` |
| Frontend app | `frontend/src/App.js` |
| React pages | `frontend/src/pages/` |
| API client | `frontend/src/services/api.js` |
| Database logs | `backend/logs/` |

---

## 🎬 Quick Start Commands

```bash
# All-in-one setup (from project root)
cd backend && npm install && npm run seed && npm run dev &
cd frontend && npm install && npm start

# OR separately
# Terminal 1: Backend
cd backend
npm install
npm run seed
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
npm start

# Access on http://localhost:3000
# Login: admin@hospital.com / admin123
```

---

## 🏥 Hospital Workflow

### Morning Procedure
1. **Doctor arrives** → System marks as available
2. **Reception logs in** → Dashboard shows slots
3. **Patients arrive** → Reception creates tokens
4. **System allocates** → Tokens assigned to slots
5. **Patients wait** → See queue position

### Mid-day Events
1. **Doctor delayed** → Staff reports delay
2. **System updates** → All patients' times recalculated
3. **Notifications sent** → Patients see new estimate
4. **Queue continues** → Fairness maintained

### Emergency Cases
1. **Emergency patient arrives** → Immediate token generation
2. **Priority insertion** → Put at front of queue
3. **Queue reordered** → Other patients moved back
4. **Doctor notified** → Takes emergency patient
5. **Others wait fairly** → No jumping allowed

### End of Day
1. **Remaining tokens** → Marked as pending
2. **No-shows recorded** → For statistics
3. **Data exported** → For reporting
4. **System closed** → Ready for next day

---

## 📝 Logging & Monitoring

### Log Files
- `backend/logs/app.log` - All operations
- `backend/logs/error.log` - Errors only
- `backend/logs/combined.log` - Everything

### View Logs
```bash
# Real-time monitoring
tail -f backend/logs/app.log

# Errors only
grep ERROR backend/logs/error.log

# Last 50 lines
tail -50 backend/logs/app.log
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL installed and running
- [ ] Node.js version 14+ installed
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Database created (`createdb opd_token_engine`)
- [ ] .env file configured
- [ ] Seed data created (`npm run seed`)
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can login with demo credentials
- [ ] Can see dashboard
- [ ] Can create token
- [ ] Can access API endpoints

---

## 🎯 Next Steps

1. **Setup** → Follow Quick Start above
2. **Explore** → Login and try demo workflows
3. **Learn** → Read relevant documentation
4. **Customize** → Modify for your hospital
5. **Deploy** → Use Docker or cloud platform
6. **Train** → Teach staff to use system
7. **Monitor** → Check logs and metrics
8. **Optimize** → Tune based on usage

---

**Version**: 1.0.0  
**Last Updated**: January 31, 2024  
**Status**: ✅ Production Ready

🏥 **Happy Hospital Operations!**
