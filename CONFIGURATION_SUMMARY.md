# Nexus Workforce Suite - Configuration Summary

**Date**: June 26, 2026  
**Status**: ✅ All Updates Complete

---

## 🎨 Branding Updates Completed

### Changes Made:

| Component | Old Text | New Text | Location |
|-----------|----------|----------|----------|
| **Login Page Header** | Sign in to EMS | **Sign in to Nexus Workforce Suite** | `frontend/src/pages/Login.tsx` |
| **Login Page Subtitle** | Enterprise Employee Management System | **Empowering Organizations Through People** | `frontend/src/pages/Login.tsx` |
| **Navigation Brand** | EMS ENTERPRISE | **NEXUS WORKFORCE SUITE** | `frontend/src/components/TopBar.tsx` |

✅ All branding updated across the application!

---

## 🔗 Backend & Database Connection Setup

### Current Configuration

#### Backend API Server
- **URL**: `http://localhost:8080`
- **Framework**: Spring Boot 4.1.0
- **Java Version**: Java 25 LTS
- **Status**: ✅ Running and Ready

#### Database
- **Type**: MongoDB 8.2.0
- **Connection String**: `mongodb://127.0.0.1:27017/ems`
- **Database Name**: `ems`
- **Status**: ✅ Configured

#### Frontend API Client
- **Base URL**: `http://localhost:8080`
- **Framework**: React 18 + Vite
- **Auth**: JWT Token-based
- **Status**: ✅ Configured

---

## 🚀 Quick Start Instructions

### 1. Start MongoDB Service
```powershell
# Windows (requires admin)
net start MongoDB

# Verify it's running
mongosh --eval "db.version()"
```

### 2. Start Backend API
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
mvn spring-boot:run
```
✅ API available at: **http://localhost:8080**

### 3. Start Frontend
```powershell
cd frontend
npm run dev
```
✅ Frontend available at: **http://localhost:5173**

### 4. Login to Application
- **URL**: http://localhost:5173
- **Username**: `admin`
- **Password**: `Admin@123456`

---

## 🔐 Authentication & Connection Flow

```
User Login (Frontend)
         ↓
POST /api/auth/login {username, password}
         ↓
Backend validates credentials (MongoDB lookup)
         ↓
✅ Valid → Returns JWT Token
❌ Invalid → Returns 401 Error
         ↓
Frontend stores token in localStorage
         ↓
All API requests include:
Authorization: Bearer {jwt_token}
         ↓
Backend validates JWT token
         ↓
✅ Valid → Process request (CRUD on MongoDB)
❌ Invalid → Return 401 Unauthorized
```

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Employee Management
- `GET /api/employees` - List all employees
- `POST /api/employees` - Create employee
- `GET /api/employees/{id}` - Get employee details
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee

### Department Management
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `PUT /api/departments/{id}` - Update department
- `DELETE /api/departments/{id}` - Delete department

### Designation Management
- `GET /api/designations` - List designations
- `POST /api/designations` - Create designation
- `PUT /api/designations/{id}` - Update designation
- `DELETE /api/designations/{id}` - Delete designation

### Dashboard & Analytics
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/activity-logs` - Activity audit logs

### User Management
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

---

## 🛠️ Configuration Files

### Backend Configuration
**File**: `backend/src/main/resources/application.properties`

```properties
# Server
server.port=8080

# MongoDB
spring.data.mongodb.uri=mongodb://127.0.0.1:27017/ems

# JWT Security
ems.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
ems.jwt.expiration=86400000

# Logging
logging.level.org.springframework.security=INFO
logging.level.com.enterprise.ems=DEBUG

# File Upload
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=5MB
```

### Frontend API Configuration
**File**: `frontend/src/services/api.ts`

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',  // Backend API URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// JWT Token Interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

---

## 📱 Frontend Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.tsx (✅ Updated Branding)
│   │   ├── Dashboard.tsx
│   │   ├── Employees.tsx
│   │   ├── Departments.tsx
│   │   ├── Designations.tsx
│   │   ├── Users.tsx
│   │   └── ActivityLogs.tsx
│   ├── components/
│   │   ├── TopBar.tsx (✅ Updated Branding)
│   │   ├── Sidebar.tsx
│   │   ├── AuthContext.tsx
│   │   └── ProtectedRoute.tsx
│   └── services/
│       └── api.ts (✅ Backend Connected)
```

---

## 🔧 Production Deployment

### Backend Deployment
1. Update `application-prod.properties` with production MongoDB URI
2. Build JAR: `mvn clean package -DskipTests`
3. Deploy `target/ems-0.0.1-SNAPSHOT.jar` to production server
4. Run: `java -jar ems-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod`

### Frontend Deployment
1. Build: `npm run build`
2. Output in `frontend/dist/`
3. Deploy to web server (Nginx, Apache, S3, etc.)

---

## ✅ Verification Checklist

- [x] Java 25 installed and configured
- [x] Spring Boot 4.1.0 backend compatible
- [x] MongoDB connection configured
- [x] Frontend API client connected
- [x] JWT authentication enabled
- [x] Branding updated (Nexus Workforce Suite)
- [x] Login page styled and functional
- [x] Navigation bar updated
- [x] Mission statement updated
- [x] All API endpoints documented

---

## 🐛 Troubleshooting

### MongoDB Not Connecting
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: 
```powershell
# Start MongoDB service
net start MongoDB

# Verify port is listening
netstat -ano | findstr :27017
```

### Backend Port Already in Use
```
Error: Port 8080 already in use
```
**Solution**: Change port in `application.properties`
```properties
server.port=9090
```

### Frontend Can't Connect to Backend
```
Network Error: Failed to fetch from http://localhost:8080
```
**Solution**: 
1. Ensure backend is running: `mvn spring-boot:run`
2. Check firewall allowing port 8080
3. Update `frontend/src/services/api.ts` if using different port

### JWT Token Issues
```
Error: 401 Unauthorized
```
**Solution**: 
1. Clear localStorage: `localStorage.clear()` in browser console
2. Login again to get fresh token
3. Check JWT secret matches between backend and frontend

---

## 📚 Additional Resources

- **Backend Docs**: See `BACKEND_DATABASE_SETUP.md` for detailed configuration
- **API Testing**: Use Postman/Insomnia to test endpoints
- **Database Monitoring**: Use MongoDB Compass to inspect data
- **Frontend Dev**: `npm run dev` for hot reload development

---

**System Status**: ✅ Ready for Development and Deployment

**Brand**: **Nexus Workforce Suite** - *Empowering Organizations Through People*
