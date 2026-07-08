# Nexus Workforce Suite - Complete Setup Guide

**Latest Update**: June 26, 2026  
**System**: Java 25 LTS + Spring Boot 4.1.0 + React 18 + MongoDB 8.2.0

---

## 🎯 System Overview

```
NEXUS WORKFORCE SUITE
Empowering Organizations Through People
├── Backend API (Java/Spring Boot 4.1.0)
├── Frontend UI (React 18/Vite)
└── Database (MongoDB 8.2.0)
```

---

## 📡 Backend & Database Connection

### 1. **Backend Configuration** (`backend/src/main/resources/application.properties`)

```properties
# Server Configuration
server.port=8080

# MongoDB Connection
spring.data.mongodb.uri=mongodb://127.0.0.1:27017/ems

# Security & JWT
ems.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
ems.jwt.expiration=86400000

# Logging
logging.level.org.springframework.security=INFO
logging.level.com.enterprise.ems=DEBUG

# File Upload
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=5MB
```

#### For Production Environment
Create `backend/src/main/resources/application-prod.properties`:
```properties
# Production MongoDB Atlas (Cloud)
spring.data.mongodb.uri=mongodb+srv://username:password@cluster.mongodb.net/ems?retryWrites=true&w=majority

# Production Settings
server.port=8080
logging.level.org.springframework.security=WARN
logging.level.com.enterprise.ems=INFO
ems.jwt.expiration=604800000
```

### 2. **Start MongoDB**

#### Option A: Local MongoDB Service (Windows)
```powershell
# Admin Terminal Required
net start MongoDB

# Verify connection
mongosh --eval "db.version()"
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/ems`
4. Update `spring.data.mongodb.uri` in application.properties

#### Option C: Docker Container
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 3. **Frontend API Configuration** (`frontend/src/services/api.ts`)

Already configured for backend connection:
```typescript
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});
```

#### For Production
Update `baseURL` to your production API server:
```typescript
const api = axios.create({
  baseURL: 'https://api.yourdomain.com',  // Production URL
  headers: {
    'Content-Type': 'application/json',
  },
});
```

---

## 🚀 Running the Full Application Stack

### Prerequisites
- ✅ Java 25 installed and in PATH
- ✅ Maven 3.9.16 installed
- ✅ Node.js 22.20.0 and npm 10.9.3 installed
- ✅ MongoDB 8.2.0 running

### Step-by-Step Startup

**Terminal 1: MongoDB Service**
```powershell
# Start MongoDB (admin rights required on Windows)
net start MongoDB

# Or verify it's running
mongosh --eval "db.adminCommand('ping')"
```

**Terminal 2: Backend API**
```powershell
# Navigate to backend
cd backend

# Set Java 25 as active JDK
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"

# Start Spring Boot application
mvn spring-boot:run
```
✅ Backend API running at: **http://localhost:8080**
✅ API Swagger Docs: **http://localhost:8080/swagger-ui.html** (if enabled)

**Terminal 3: Frontend UI**
```powershell
# Navigate to frontend
cd frontend

# Start development server
npm run dev
```
✅ Frontend running at: **http://localhost:5173**

**Step 4: Access Application**
1. Open browser to: **http://localhost:5173**
2. Login with demo credentials:
   - **Username**: `admin`
   - **Password**: `Admin@123456`

---

## 🔗 Backend API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login` | POST | User login (returns JWT token) |
| `/api/auth/logout` | POST | User logout |
| `/api/employees` | GET/POST | Get/create employees |
| `/api/employees/{id}` | GET/PUT/DELETE | Employee operations |
| `/api/departments` | GET/POST | Department management |
| `/api/designations` | GET/POST | Designation management |
| `/api/activity-logs` | GET | Activity audit logs |
| `/api/dashboard/stats` | GET | Dashboard statistics |
| `/api/users` | GET/POST | User management |

---

## 🔐 Authentication Flow

```
Frontend Login Page
    ↓
    POST /api/auth/login {username, password}
    ↓
Backend Validates Credentials (MongoDB)
    ↓
    ✅ Valid → Returns JWT Token
    ❌ Invalid → Returns 401 Error
    ↓
Frontend Stores Token: localStorage.getItem('ems_token')
    ↓
All Subsequent Requests Include:
    Authorization: Bearer {token}
    ↓
Backend Validates JWT in SecurityConfig
    ↓
Access Granted/Denied
```

---

## 📊 Database Schema

### MongoDB Collections

**users**
```json
{
  "_id": ObjectId,
  "username": "admin",
  "password": "hashed_password",
  "email": "admin@nexus.com",
  "role": "ADMIN",
  "createdAt": ISODate
}
```

**employees**
```json
{
  "_id": ObjectId,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@nexus.com",
  "department": ObjectId,
  "designation": ObjectId,
  "salary": 50000,
  "joinDate": ISODate,
  "status": "ACTIVE"
}
```

**departments**
```json
{
  "_id": ObjectId,
  "name": "Engineering",
  "description": "Product Development",
  "budget": 500000
}
```

**designations**
```json
{
  "_id": ObjectId,
  "name": "Senior Engineer",
  "description": "Lead development team",
  "level": 5
}
```

**activity_logs**
```json
{
  "_id": ObjectId,
  "action": "CREATE",
  "entity": "Employee",
  "entityId": ObjectId,
  "userId": ObjectId,
  "timestamp": ISODate,
  "details": {}
}
```

---

## 🛠️ Development Commands

### Backend (Maven)
```bash
# Build application
mvn clean package

# Run with tests
mvn clean install

# Run specific profile
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=prod"

# Generate JAR for deployment
mvn clean package -DskipTests
java -jar target/ems-0.0.1-SNAPSHOT.jar
```

### Frontend (npm)
```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Linting
npm run lint
```

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
✅ **Solution**: Ensure MongoDB service is running
```powershell
net start MongoDB
# Or use Docker
docker run -d -p 27017:27017 mongo:latest
```

### Backend Port Already in Use
```
Error: Port 8080 already in use
```
✅ **Solution**: Change port in `application.properties`
```properties
server.port=9090
```
Then update frontend `api.ts`:
```typescript
baseURL: 'http://localhost:9090'
```

### CORS Errors (Frontend can't reach Backend)
```
Access to XMLHttpRequest has been blocked by CORS
```
✅ **Solution**: Update backend `SecurityConfig.java`
```java
@Bean
public WebSecurityCustomizer webSecurityCustomizer() {
    return (web) -> web.ignoring().requestMatchers("/api/auth/login");
}

@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
    configuration.setAllowedMethods(Arrays.asList("*"));
    configuration.setAllowedHeaders(Arrays.asList("*"));
    configuration.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
}
```

### Frontend Can't Connect to Backend
```
Network Error: Failed to fetch
```
✅ **Solution**: Check if backend is running
```powershell
# Check if port 8080 is listening
netstat -ano | findstr :8080

# Or test with curl
curl http://localhost:8080/api/health
```

---

## 📦 Production Deployment

### Backend Deployment (Docker)
```dockerfile
# Dockerfile
FROM openjdk:25-jdk-slim
COPY target/ems-0.0.1-SNAPSHOT.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
EXPOSE 8080
```

```bash
# Build Docker image
docker build -t ems-backend:latest .

# Run container
docker run -d -p 8080:8080 \
  -e SPRING_DATA_MONGODB_URI="mongodb://mongo:27017/ems" \
  ems-backend:latest
```

### Frontend Deployment (Nginx)
```nginx
server {
    listen 80;
    server_name nexus-workforce.com;
    
    location / {
        root /var/www/html;
        try_files $uri /index.html;
    }
    
    location /api {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## ✅ Verification Checklist

- [ ] Java 25 installed and verified
- [ ] Spring Boot 4.1.0 backend built successfully
- [ ] MongoDB running and accessible
- [ ] Backend API responding on http://localhost:8080
- [ ] Frontend built and running on http://localhost:5173
- [ ] Can login with demo credentials
- [ ] API calls working from frontend
- [ ] JWT token being stored in localStorage
- [ ] All CRUD operations working

---

## 📞 Support & Debugging

### Enable Debug Logging
Update `application.properties`:
```properties
logging.level.org.springframework=DEBUG
logging.level.org.springframework.security=DEBUG
logging.level.com.enterprise.ems=DEBUG
```

### Monitor API Requests
Use browser Developer Tools (F12) → Network tab to inspect all API calls

### Database Monitoring
```bash
# Connect to MongoDB
mongosh

# List databases
show dbs

# Use EMS database
use ems

# List collections
show collections

# Query users
db.users.find()
```

---

**Status**: ✅ Ready for Development & Deployment  
**Brand**: Nexus Workforce Suite - Empowering Organizations Through People
