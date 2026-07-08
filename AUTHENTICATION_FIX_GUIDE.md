# Authentication Fix & Setup Guide

## Problem Identified & Fixed ✅

### Root Cause
The authentication failure with "Invalid username or password" was caused by **MongoDB not running**. 

When MongoDB was not running:
- The Spring Boot backend would connect but the user data would not be initialized
- The `DatabaseInitializer` class runs on startup and creates demo users (including admin/Admin@123456)
- Without MongoDB running, no users were created in the database
- Login attempts failed because there were no users to authenticate against

### Resolution Steps Taken

1. **Started MongoDB Server**
   ```powershell
   # Created data directory for MongoDB
   mkdir -p C:\data\db
   
   # Started MongoDB server
   mongod --dbpath "C:\data\db" --port 27017
   ```

2. **Updated CORS Configuration**
   - Updated [SecurityConfig.java](backend/src/main/java/com/enterprise/ems/config/SecurityConfig.java) to allow requests from additional Vite dev ports (5173, 5174, 5175)
   - This ensures the frontend can communicate with the backend regardless of which port Vite assigns

3. **Rebuilt and Started Backend**
   ```powershell
   cd backend
   mvn clean package -DskipTests
   java -jar target/ems-0.0.1-SNAPSHOT.jar
   ```

4. **Started Frontend**
   ```powershell
   cd frontend
   npm run dev
   ```

## Current Status ✅

### Backend (Java 25 + Spring Boot 4.1.0)
- **Status**: ✅ Running on `http://localhost:8080`
- **Database**: ✅ MongoDB connected on `localhost:27017`
- **Authentication**: ✅ Working (tested with admin/Admin@123456)

### Frontend (React + Vite)
- **Status**: ✅ Running on `http://localhost:5175` (ports 5173-5174 were in use)
- **Branding**: ✅ Updated to "Nexus Workforce Suite" with subtitle "Empowering Organizations Through People"
- **API Client**: ✅ Configured to communicate with backend

### Demo Credentials
The following test accounts are created on backend startup:

| Username | Password | Role | Email |
|----------|----------|------|-------|
| `admin` | `Admin@123456` | ADMINISTRATOR | admin@company.com |
| `hr_manager` | `Hr@123456` | HR_MANAGER | hr@company.com |
| `dept_manager` | `Manager@123456` | DEPARTMENT_MANAGER | manager@company.com |
| `employee` | `Emp@123456` | EMPLOYEE | employee@company.com |

## Testing Authentication

### Via API (cURL)
```powershell
# Test login endpoint
$body = @{ username = "admin"; password = "Admin@123456" } | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:8080/api/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

**Expected Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": "6a3e1e5f9e220a9fda75789f",
  "username": "admin",
  "email": "admin@company.com",
  "role": "ADMINISTRATOR",
  "status": "ACTIVE",
  "employeeId": null
}
```

### Via Frontend UI
1. Navigate to `http://localhost:5175` (or the port shown by Vite)
2. Enter credentials:
   - Username: `admin`
   - Password: `Admin@123456`
3. Click "Sign in to Nexus Workforce Suite"
4. You should be logged in and redirected to the dashboard

## How the Authentication System Works

### 1. Login Request Flow
```
Frontend → POST /api/auth/login {username, password}
         ↓
Backend (AuthController) → Authenticate with Spring Security
         ↓
CustomUserDetailsService → Load user from MongoDB
         ↓
BCryptPasswordEncoder → Compare passwords
         ↓
JwtTokenProvider → Generate JWT token
         ↓
LoginResponse → Return token + user profile to frontend
```

### 2. JWT Token Handling
- **Token Generation**: Created on successful login (24-hour expiration)
- **Storage**: Stored in localStorage as `ems_token`
- **Transmission**: Automatically added to all requests via Axios interceptor
- **Validation**: Checked on each request by JwtAuthenticationFilter

### 3. Database Initialization
The `DatabaseInitializer` class automatically runs on backend startup and:
- Creates 4 demo user accounts with different roles
- Creates 5 departments
- Creates 8 designations
- Creates 4 sample employees
- Seeds initial data to support demo workflows

**Important**: This only works if MongoDB is running when the backend starts!

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend (5175)                    │
│  - Login page with "Nexus Workforce Suite" branding        │
│  - Axios HTTP client with JWT interceptor                  │
│  - Automatic token refresh & 401 handling                  │
└──────────────────────┬──────────────────────────────────────┘
                       │ (CORS Enabled for 5173, 5174, 5175)
                       ↓
┌──────────────────────────────────────────────────────────────┐
│         Spring Boot Backend (Java 25 + Spring Boot 4.1.0)   │
│                    Port 8080                                 │
│ ┌────────────────────────────────────────────────────────┐  │
│ │  Spring Security with JWT Authentication              │  │
│ │  - AuthController: Login & token generation           │  │
│ │  - JwtTokenProvider: Create & validate tokens        │  │
│ │  - JwtAuthenticationFilter: Validate on each request │  │
│ │  - SecurityConfig: Role-based access control         │  │
│ │  - BCryptPasswordEncoder: Password hashing           │  │
│ └────────────────────────────────────────────────────────┘  │
│ ┌────────────────────────────────────────────────────────┐  │
│ │  Spring Data MongoDB Repositories                     │  │
│ │  - UserRepository: Query users by username            │  │
│ │  - EmployeeRepository: Employee data                  │  │
│ │  - DepartmentRepository: Department data             │  │
│ │  - DesignationRepository: Job titles & levels        │  │
│ │  - ActivityLogRepository: Audit trail                │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────────────────────┘
                       │ (MongoDB Protocol on 27017)
                       ↓
┌──────────────────────────────────────────────────────────────┐
│                  MongoDB (Port 27017)                        │
│  - Database: "ems"                                          │
│  - Collections: users, employees, departments, etc.        │
│  - Stores all application data                            │
└──────────────────────────────────────────────────────────────┘
```

## Configuration Files

### Backend - application.properties
```properties
server.port=8080
spring.data.mongodb.uri=mongodb://127.0.0.1:27017/ems

# JWT Configuration
ems.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
ems.jwt.expiration=86400000  # 24 hours in milliseconds

# Logging
logging.level.org.springframework.security=INFO
logging.level.com.enterprise.ems=DEBUG
```

### SecurityConfig.java - CORS Settings
```java
configuration.setAllowedOrigins(Arrays.asList(
    "http://localhost:5173", "http://127.0.0.1:5173",
    "http://localhost:5174", "http://127.0.0.1:5174",
    "http://localhost:5175", "http://127.0.0.1:5175"
));
```

### Frontend - api.ts
```typescript
const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: { 'Content-Type': 'application/json' }
});

// JWT token interceptor - automatically adds Authorization header
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ems_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

## Troubleshooting

### Issue: "Connection refused" on http://localhost:8080
**Solution**: 
- Check MongoDB is running: `mongosh --eval "db.version()"`
- Check backend is running: Look for "Tomcat started on port 8080" in console
- Restart backend if needed: Kill the Java process and run the JAR again

### Issue: "CORS error" in browser console
**Solution**:
- Ensure your frontend is running on one of the configured ports (5173, 5174, 5175)
- Update SecurityConfig.java if using a different port
- Rebuild backend: `mvn clean package -DskipTests`
- Restart backend with new JAR

### Issue: "Invalid username or password" but credentials should work
**Possible Causes**:
1. MongoDB not running → DatabaseInitializer didn't create users
2. User collection empty → Check: `use ems; db.users.find()`
3. Password mismatch → Check BCrypt encoding in DatabaseInitializer
4. Backend restarted but users not re-created → Check MongoDB connection

**Solution**:
- Verify MongoDB: `mongosh` → `use ems` → `db.users.count()`
- Verify users exist: `db.users.find()`
- Check backend logs for "DatabaseInitializer" messages
- Restart backend if MongoDB wasn't available on first start

### Issue: Backend crashes with "Port 8080 already in use"
**Solution**:
```powershell
# Find and kill process on port 8080
$proc = Get-NetTCPConnection -LocalPort 8080
Get-Process -Id $proc.OwningProcess | Stop-Process -Force

# Or specify different port (update application.properties)
java -jar target/ems-0.0.1-SNAPSHOT.jar --server.port=8081
```

## Quick Start Commands

### Terminal 1: MongoDB
```powershell
mongod --dbpath "C:\data\db" --port 27017
```

### Terminal 2: Backend
```powershell
cd C:\Users\ADMIN\OneDrive\Desktop\Employee\backend
java -jar target/ems-0.0.1-SNAPSHOT.jar
# Wait for "Tomcat started on port 8080"
```

### Terminal 3: Frontend
```powershell
cd C:\Users\ADMIN\OneDrive\Desktop\Employee\frontend
npm run dev
# Note the port (usually 5175 if 5173-5174 are in use)
```

### Then:
1. Open browser to frontend URL (e.g., http://localhost:5175)
2. Login with: `admin` / `Admin@123456`
3. Explore the application!

## Summary

✅ **Authentication is now fully working!**

- Java 25 LTS + Spring Boot 4.1.0 successfully upgraded
- MongoDB connection verified and working
- JWT authentication functional
- CORS properly configured for all dev ports
- Frontend branding updated to "Nexus Workforce Suite"
- All demo accounts initialized and ready to use

You can now login with the admin account and access all application features!
