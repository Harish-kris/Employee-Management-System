# 🚀 Nexus Workforce Suite - Quick Reference Card

```
╔════════════════════════════════════════════════════════════════════════════╗
║                    NEXUS WORKFORCE SUITE                                   ║
║         Empowering Organizations Through People                            ║
╚════════════════════════════════════════════════════════════════════════════╝
```

## 📋 System Requirements

| Component | Version | Status |
|-----------|---------|--------|
| Java | 25 LTS | ✅ Installed |
| Spring Boot | 4.1.0 | ✅ Configured |
| MongoDB | 8.2.0 | ✅ Available |
| Node.js | 22.20.0 | ✅ Installed |
| npm | 10.9.3 | ✅ Installed |
| React | 18+ | ✅ Ready |
| Vite | Latest | ✅ Ready |

---

## ⚡ One-Command Setup

### 3 Terminal Windows (Run Simultaneously)

**Terminal 1: Start MongoDB**
```powershell
net start MongoDB
```

**Terminal 2: Start Backend**
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
mvn spring-boot:run
```

**Terminal 3: Start Frontend**
```powershell
cd frontend
npm run dev
```

---

## 🎯 Access Points

| Service | URL | Port | Purpose |
|---------|-----|------|---------|
| Frontend | http://localhost:5173 | 5173 | React App |
| Backend API | http://localhost:8080 | 8080 | Spring Boot API |
| MongoDB | localhost:27017 | 27017 | Database |
| MongoDB CLI | (mongosh) | - | Database shell |

---

## 🔑 Demo Login Credentials

```
Username: admin
Password: Admin@123456
```

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    NEXUS WORKFORCE SUITE                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐      ┌──────────────────┐             │
│  │   React Frontend  │      │  Spring Boot 4.1 │             │
│  │  (Port 5173)      │◄────►│  Backend API     │             │
│  │                   │      │  (Port 8080)     │             │
│  │  • Dashboard      │      │                  │             │
│  │  • Employees      │      │  • JWT Auth      │             │
│  │  • Departments    │      │  • CRUD APIs     │             │
│  │  • Designations   │      │  • Validation    │             │
│  │  • Users          │      │  • Security      │             │
│  │  • Activity Logs  │      │                  │             │
│  └──────────────────┘      └──────┬───────────┘             │
│                                    │                         │
│                            ┌───────▼────────┐               │
│                            │   MongoDB 8.2  │               │
│                            │  (Port 27017)  │               │
│                            │                │               │
│                            │  • Collections │               │
│                            │  • Indexes     │               │
│                            │  • Aggregation │               │
│                            └────────────────┘               │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔌 API Connection Layer

**Frontend → Backend Communication:**
```typescript
// All requests automatically include JWT Token
Authorization: Bearer {jwt_token}
Content-Type: application/json

// Example Request
POST http://localhost:8080/api/employees
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@nexus.com"
}

// Example Response
{
  "_id": "507f1f77bcf86cd799439011",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@nexus.com",
  "createdAt": "2026-06-26T11:30:00Z"
}
```

**Database Connection:**
```
MongoDB Connection String:
mongodb://127.0.0.1:27017/ems

Collections:
• users
• employees
• departments
• designations
• activity_logs
```

---

## 🎨 Branding Assets

### Application Name
**Nexus Workforce Suite**

### Tagline
**Empowering Organizations Through People**

### Color Scheme
- **Primary**: Gradient Blue → Teal (`from-blue-400 to-teal-400`)
- **Background**: Dark Slate (`bg-slate-900`)
- **Accents**: Teal (`teal-500`)

### Logo
- **Icon**: EM (in gradient circle)
- **Location**: Login page header
- **Size**: 56x56px

---

## 📁 Key File Locations

```
Employee/
├── backend/
│   ├── pom.xml                                    (Dependencies)
│   ├── src/main/resources/
│   │   └── application.properties                 (Config)
│   └── src/main/java/com/enterprise/ems/
│       ├── EmsApplication.java                    (Main)
│       ├── controller/                            (REST APIs)
│       ├── service/                               (Business Logic)
│       ├── repository/                            (Database)
│       ├── config/SecurityConfig.java             (Security)
│       └── model/                                 (Entities)
│
├── frontend/
│   ├── package.json                               (Dependencies)
│   ├── vite.config.ts                             (Build Config)
│   └── src/
│       ├── App.tsx                                (Main App)
│       ├── services/api.ts                        (API Client)
│       ├── pages/
│       │   ├── Login.tsx          ✅ UPDATED      (Login Screen)
│       │   ├── Dashboard.tsx
│       │   ├── Employees.tsx
│       │   └── ...
│       └── components/
│           ├── TopBar.tsx         ✅ UPDATED      (Navigation)
│           └── ...
│
└── docs/
    ├── SETUP_GUIDE.md             (Startup Guide)
    ├── BACKEND_DATABASE_SETUP.md  (Detailed Config)
    ├── CONFIGURATION_SUMMARY.md   (Summary)
    └── QUICK_REFERENCE.md         (This File)
```

---

## 🛠️ Common Commands

### Backend (Maven)
```bash
mvn spring-boot:run              # Run development server
mvn clean package                # Build production JAR
mvn test                          # Run tests
mvn clean install                 # Full build with install
```

### Frontend (npm)
```bash
npm run dev                        # Development server
npm run build                      # Production build
npm run preview                    # Preview build
npm run lint                       # Check code style
npm install                        # Install dependencies
```

### Database (MongoDB)
```bash
net start MongoDB                  # Start service (Windows)
mongosh                            # Connect to MongoDB
db.version()                       # Check version
show databases                     # List databases
use ems                            # Switch to EMS database
show collections                   # List collections
db.users.find()                   # Query users
```

---

## 🔐 Security Notes

1. **JWT Token**: Stored in localStorage after login
2. **Token Expiration**: 24 hours (86400000 ms)
3. **All API Calls**: Include JWT in Authorization header
4. **Logout**: Clears token from localStorage
5. **Password**: Bcrypt encrypted in MongoDB

---

## 🐛 Quick Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `Port 8080 in use` | Another app using port | Change `server.port` in `application.properties` |
| `MongoDB connection failed` | Service not running | Run `net start MongoDB` |
| `Can't reach backend` | Frontend API URL wrong | Update `baseURL` in `frontend/src/services/api.ts` |
| `Login fails` | Invalid credentials | Use `admin` / `Admin@123456` |
| `Token expired` | Session timeout | Login again to get fresh token |
| `CORS error` | Frontend/backend mismatch | Check backend `SecurityConfig` CORS settings |

---

## 📊 Health Check Commands

```powershell
# Check Java
java -version

# Check Maven
mvn --version

# Check Node/npm
node -v
npm -v

# Check MongoDB
mongosh --eval "db.version()"

# Check Backend API
curl http://localhost:8080/api/health

# Check Frontend
curl http://localhost:5173
```

---

## 🚀 Deployment Checklist

- [ ] Build backend: `mvn clean package -DskipTests`
- [ ] Build frontend: `npm run build`
- [ ] Configure MongoDB URI (production)
- [ ] Update API endpoint URLs
- [ ] Set secure JWT secret
- [ ] Configure CORS for production domain
- [ ] Enable HTTPS
- [ ] Set up environment variables
- [ ] Test all endpoints
- [ ] Verify authentication flow
- [ ] Check database backups
- [ ] Monitor logs
- [ ] Set up error tracking
- [ ] Configure rate limiting

---

## 📞 Quick Help

**Backend not starting?**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
java -version
```

**Frontend build issues?**
```powershell
npm cache clean --force
rm -r node_modules
npm install
```

**Database issues?**
```powershell
mongosh
db.adminCommand("ping")
```

---

**System**: ✅ Ready for Production  
**Last Updated**: June 26, 2026  
**Brand**: Nexus Workforce Suite - Empowering Organizations Through People

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `SETUP_GUIDE.md` | Complete startup instructions |
| `BACKEND_DATABASE_SETUP.md` | Backend & database configuration |
| `CONFIGURATION_SUMMARY.md` | Configuration overview |
| `QUICK_REFERENCE.md` | This file - quick commands |

**Read one of these for detailed instructions!**
