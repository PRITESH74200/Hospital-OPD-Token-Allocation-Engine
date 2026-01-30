# OPD Token Allocation Engine - Deployment & Setup Guide

## Table of Contents

1. [Quick Start](#quick-start)
2. [System Requirements](#system-requirements)
3. [Detailed Backend Setup](#detailed-backend-setup)
4. [Detailed Frontend Setup](#detailed-frontend-setup)
5. [Database Configuration](#database-configuration)
6. [Environment Variables](#environment-variables)
7. [Running the Application](#running-the-application)
8. [Data Seeding](#data-seeding)
9. [Testing the APIs](#testing-the-apis)
10. [Troubleshooting](#troubleshooting)
11. [Production Deployment](#production-deployment)

---

## Quick Start

For experienced developers, here's the minimal setup:

### Backend (5 minutes)
```bash
cd opd-token-engine/backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm run seed
npm run dev
```

### Frontend (5 minutes)
```bash
cd opd-token-engine/frontend
npm install
npm start
```

**Access Application**: http://localhost:3000

**Demo Credentials**:
- Email: `admin@hospital.com`
- Password: `admin123`

---

## System Requirements

### Hardware
- **Minimum**: 2GB RAM, 2 CPU cores
- **Recommended**: 4GB RAM, 4 CPU cores
- **Storage**: 5GB free disk space

### Software

| Component | Version | Download |
|-----------|---------|----------|
| Node.js | ≥ 14.x | https://nodejs.org |
| npm | ≥ 6.x | Included with Node.js |
| PostgreSQL | ≥ 12.x | https://postgresql.org |
| Git | Latest | https://git-scm.com |

### Supported Operating Systems
- ✅ Windows 10+ (64-bit)
- ✅ macOS 10.15+
- ✅ Linux (Ubuntu 18.04+, Debian 10+, CentOS 7+)

---

## Detailed Backend Setup

### Step 1: Install Prerequisites

#### Windows
```bash
# Install Node.js
# Download from https://nodejs.org and run installer

# Install PostgreSQL
# Download from https://postgresql.org and run installer
# Remember PostgreSQL password during installation

# Verify installation
node --version    # Should show v14+
npm --version     # Should show 6+
psql --version    # Should show PostgreSQL 12+
```

#### macOS
```bash
# Using Homebrew
brew install node postgresql

# Verify installation
node --version
npm --version
psql --version
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install nodejs npm postgresql postgresql-contrib

# Verify installation
node --version
npm --version
psql --version
```

### Step 2: Clone and Navigate

```bash
# Navigate to project directory
cd opd-token-engine/backend

# Verify you're in the right place
ls -la  # Should see: src/, seeds/, package.json, .env.example
```

### Step 3: Install Dependencies

```bash
# Install all npm packages
npm install

# Verify installation
npm list

# This should install:
# - express (web framework)
# - sequelize (ORM)
# - pg (PostgreSQL driver)
# - jsonwebtoken (JWT)
# - bcryptjs (password hashing)
# - cors (cross-origin requests)
# - morgan (HTTP logging)
# - winston (application logging)
```

### Step 4: Configure PostgreSQL

#### Create Database and User

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE opd_token_engine;

-- Create user (recommended)
CREATE USER opd_user WITH PASSWORD 'opd_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE opd_token_engine TO opd_user;

-- Exit psql
\q
```

#### Alternative: Command Line

```bash
# Windows/macOS/Linux
createdb -U postgres opd_token_engine

# Create user
psql -U postgres opd_token_engine
# Then in psql:
# CREATE USER opd_user WITH PASSWORD 'opd_secure_password';
# GRANT ALL PRIVILEGES ON DATABASE opd_token_engine TO opd_user;
```

### Step 5: Setup Environment Variables

```bash
# Copy example file
cp .env.example .env

# Edit .env file with your editor
# Or use command line:
```

Create/Edit `.env` file:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=opd_token_engine
DB_USER=opd_user
DB_PASSWORD=opd_secure_password

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d

# Hospital Configuration
HOSPITAL_NAME=City Hospital OPD
HOSPITAL_CITY=New York
HOSPITAL_CONTACT=+1-555-0100

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### Step 6: Test Database Connection

```bash
# Test PostgreSQL connection
psql -h localhost -U opd_user -d opd_token_engine -c "SELECT version();"

# If connection fails, check:
# 1. PostgreSQL is running
# 2. Database exists: psql -U postgres -l
# 3. User exists: psql -U postgres -c "\du"
# 4. Credentials in .env match
```

### Step 7: Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Expected output:
# 🏥 Hospital OPD Token Allocation Engine
# ✓ Database connected successfully
# ✓ Server running on http://localhost:5000
# ✓ Ready for requests
```

---

## Detailed Frontend Setup

### Step 1: Navigate to Frontend Directory

```bash
cd opd-token-engine/frontend
ls -la  # Should see: src/, public/, package.json, .env
```

### Step 2: Install Dependencies

```bash
# Install all npm packages
npm install

# Verify installation
npm list

# Key packages:
# - react (UI framework)
# - react-router-dom (routing)
# - axios (HTTP client)
```

### Step 3: Configure Environment Variables

Frontend automatically proxies to `http://localhost:5000` (see package.json).

Optional: Create `.env` file for additional configuration:
```env
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_APP_TITLE=OPD Token Allocation Engine
```

### Step 4: Start Frontend Development Server

```bash
# Start development server
npm start

# Expected output:
# Compiled successfully!
# You can now view the app in the browser.
# Local: http://localhost:3000
# On Your Network: http://192.168.x.x:3000
```

Browser should automatically open http://localhost:3000

---

## Database Configuration

### Automatic Synchronization

The application automatically creates/updates tables on startup:

```javascript
// In backend/src/models/index.js
const syncDatabase = async () => {
  await sequelize.sync({ 
    alter: true,  // Update existing tables
    force: false  // Don't drop existing tables
  });
};
```

### Manual Schema Creation

If needed, create tables manually:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors table
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255),
  license_number VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  email VARCHAR(255),
  availability_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Slots table
CREATE TABLE slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID REFERENCES doctors(id),
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_capacity INTEGER NOT NULL,
  current_count INTEGER DEFAULT 0,
  status VARCHAR(50),
  delay_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patients table
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  age_group VARCHAR(50),
  gender VARCHAR(20),
  address TEXT,
  medical_history TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tokens table
CREATE TABLE tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_number VARCHAR(50) UNIQUE NOT NULL,
  patient_id UUID REFERENCES patients(id),
  doctor_id UUID REFERENCES doctors(id),
  slot_id UUID REFERENCES slots(id),
  source VARCHAR(50) NOT NULL,
  priority INTEGER NOT NULL,
  status VARCHAR(50),
  sequence_number INTEGER,
  waiting_time INTEGER,
  is_reallocated BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_tokens_slotId_status ON tokens(slot_id, status);
CREATE INDEX idx_slots_doctorId_date ON slots(doctor_id, slot_date);
CREATE INDEX idx_tokens_patientId ON tokens(patient_id);
```

---

## Environment Variables

### Complete .env Example

```env
# ========================================
# DATABASE CONFIGURATION
# ========================================
DB_HOST=localhost
DB_PORT=5432
DB_NAME=opd_token_engine
DB_USER=opd_user
DB_PASSWORD=change_this_to_your_password
DB_DIALECT=postgres
DB_LOGGING=false  # Set to true for SQL query logging

# ========================================
# SERVER CONFIGURATION
# ========================================
PORT=5000
NODE_ENV=development  # development, staging, production

# ========================================
# JWT CONFIGURATION
# ========================================
JWT_SECRET=your_super_secret_key_min_32_characters_long
JWT_EXPIRE=7d  # Expiration time
JWT_ALGORITHM=HS256

# ========================================
# HOSPITAL CONFIGURATION
# ========================================
HOSPITAL_NAME=City Hospital OPD
HOSPITAL_CITY=New York
HOSPITAL_STATE=NY
HOSPITAL_COUNTRY=USA
HOSPITAL_ZIP=10001
HOSPITAL_CONTACT=+1-555-0100
HOSPITAL_EMAIL=opd@cityhospital.com

# ========================================
# LOGGING CONFIGURATION
# ========================================
LOG_LEVEL=info  # error, warn, info, debug
LOG_FILE=logs/app.log
LOG_MAX_SIZE=5m
LOG_MAX_FILES=5

# ========================================
# CORS CONFIGURATION
# ========================================
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true

# ========================================
# OPTIONAL: EXTERNAL SERVICES
# ========================================
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASSWORD=your-app-password
# TWILIO_ACCOUNT_SID=your_twilio_sid
# TWILIO_AUTH_TOKEN=your_twilio_token
```

### Production Environment Variables

For production, change:

```env
NODE_ENV=production
DB_PASSWORD=very_secure_random_password_32_chars
JWT_SECRET=very_long_random_secret_key_min_64_chars
JWT_EXPIRE=1d  # Shorter expiration for security
```

---

## Running the Application

### Development Mode

#### Terminal 1: Backend
```bash
cd opd-token-engine/backend
npm run dev
# Server on http://localhost:5000
```

#### Terminal 2: Frontend
```bash
cd opd-token-engine/frontend
npm start
# App on http://localhost:3000
```

### Production Mode

#### Backend
```bash
cd opd-token-engine/backend
NODE_ENV=production npm start
# Or with PM2 process manager:
# pm2 start npm --name "opd-backend" -- start
```

#### Frontend
```bash
cd opd-token-engine/frontend
npm run build
npm install -g serve
serve -s build
```

---

## Data Seeding

### Seed Sample Data

```bash
cd opd-token-engine/backend

# Run seed script
npm run seed

# Expected output:
# 🌱 Seeding database...
# ✓ Created 5 doctors
# ✓ Created 20 slots
# ✓ Created 15 patients
# ✓ Created 30 tokens
# ✓ Database seeded successfully
```

### Seed Data Includes

**Doctors** (5):
- Dr. Rajesh Kumar (General Medicine)
- Dr. Priya Singh (Cardiology)
- Dr. Amit Patel (Pediatrics)
- Dr. Sarah Johnson (Orthopedics)
- Dr. James Wilson (Dermatology)

**Slots** (20):
- Multiple slots per doctor
- Today's date with various times
- Capacity: 8-12 patients per slot

**Patients** (15):
- Various names, ages, genders
- Medical histories
- Contact information

**Tokens** (30):
- Mixed sources (walk-in, online, priority)
- Various statuses (allocated, completed, cancelled)

### Custom Seeding

To add your own data:

1. Edit `backend/seeds/seedDatabase.js`
2. Add custom doctors, slots, patients
3. Run `npm run seed`

---

## Testing the APIs

### Using curl

#### 1. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@hospital.com",
    "password": "admin123"
  }'

# Save the returned token for subsequent requests
TOKEN="eyJhbGciOi..."
```

#### 2. Get Doctors
```bash
curl -X GET http://localhost:5000/api/doctors \
  -H "Authorization: Bearer $TOKEN"
```

#### 3. Create Token
```bash
curl -X POST http://localhost:5000/api/tokens \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "doctorId": "doctor-uuid",
    "slotId": "slot-uuid",
    "source": "walk_in"
  }'
```

### Using Postman

1. Open Postman or Insomnia
2. Import collection from `documentation/postman_collection.json`
3. Set environment variables:
   - `base_url`: http://localhost:5000
   - `token`: (obtained from login response)
4. Run requests

### Using Frontend UI

1. Navigate to http://localhost:3000
2. Login with demo credentials:
   - Email: `admin@hospital.com`
   - Password: `admin123`
3. Access:
   - Dashboard: View system status
   - Reception: Create tokens
   - Admin: Manage doctors and slots

---

## Troubleshooting

### Issue: npm install fails

**Error**: `ERR! code ERESOLVE, ERESOLVE unable to resolve dependency tree`

**Solution**:
```bash
# Use legacy peer deps flag
npm install --legacy-peer-deps

# Or upgrade npm
npm install -g npm@latest
npm install
```

### Issue: PostgreSQL Connection Failed

**Error**: `connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
```bash
# Check if PostgreSQL is running
# Windows: Check Services app
# macOS: brew services list
# Linux: sudo systemctl status postgresql

# Start PostgreSQL if stopped
# Windows: Services > PostgreSQL > Start
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Test connection
psql -U postgres
```

### Issue: Port Already in Use

**Error**: `listen EADDRINUSE :::5000`

**Solution**:
```bash
# Kill process on port 5000
# Windows: netstat -ano | findstr :5000
#         taskkill /PID {PID} /F

# macOS/Linux: lsof -i :5000
#              kill -9 {PID}

# Or change port in .env
# PORT=5001
```

### Issue: JWT Token Invalid

**Error**: `Invalid or expired token`

**Solution**:
1. Clear browser localStorage: `localStorage.clear()`
2. Login again
3. Ensure JWT_SECRET in .env matches on both instances
4. Check token expiration: `JWT_EXPIRE=7d`

### Issue: React App Not Connecting to Backend

**Error**: CORS error or `Cannot connect to server`

**Solution**:
```bash
# Verify backend is running on port 5000
curl http://localhost:5000/api/doctors

# Check frontend package.json has proxy:
# "proxy": "http://localhost:5000"

# Restart both servers after changes
```

### Issue: Database Tables Not Created

**Error**: `relation "users" does not exist`

**Solution**:
```bash
# Delete database and reseed
dropdb opd_token_engine
createdb opd_token_engine

cd backend
npm run seed
```

---

## Production Deployment

### Docker Deployment

#### Docker Installation

```bash
# Install Docker: https://docker.com/products/docker-desktop
docker --version  # Verify
```

#### Dockerfile

Create `backend/Dockerfile`:
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

#### Build and Run

```bash
# Build image
docker build -t opd-token-engine-backend .

# Run container
docker run -p 5000:5000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PASSWORD=your_password \
  opd-token-engine-backend
```

### Cloud Deployment (Heroku)

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create opd-token-engine

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### AWS Deployment

1. **EC2 Instance**:
   - Launch Ubuntu 20.04 instance
   - Install Node.js and PostgreSQL
   - Clone repository
   - Run application

2. **RDS Database**:
   - Create PostgreSQL database
   - Update DB_HOST in .env to RDS endpoint

3. **Elastic Beanstalk**:
   ```bash
   eb init
   eb create
   eb deploy
   ```

---

## Monitoring & Logs

### View Application Logs

```bash
# Backend logs
tail -f logs/app.log

# Real-time backend activity
tail -f logs/app.log | grep -v "GET /api/health"

# Error logs
tail -f logs/error.log
```

### Health Check Endpoint

```bash
curl http://localhost:5000/api/health

# Response:
# {
#   "status": "ok",
#   "timestamp": "2024-01-31T10:30:00Z",
#   "database": "connected",
#   "uptime": 3600
# }
```

---

**Last Updated:** January 31, 2024  
**Version:** 1.0.0
