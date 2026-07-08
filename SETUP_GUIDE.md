# Employee Management System - Setup & Run Guide

**Date**: June 26, 2026  
**Java Version**: 25 LTS (Latest)  
**Spring Boot**: 4.1.0 (Updated for Java 25 compatibility)

## ✅ Completed Upgrades

### Java Runtime: 21 → 25 LTS
- Java 25 is the latest Long-Term Support release (Released Sept 2025)
- Fully supported until at least September 2030

### Spring Boot: 3.3.0 → 4.1.0
- Spring Boot 3.3.0 was released before Java 25 and had compatibility issues
- Spring Boot 4.1.0 provides full Java 25 support
- All dependencies have been verified and are compatible

### Current Environment
```
Java:    25 (Java(TM) SE Runtime Environment 25+37-LTS-3491)
Maven:   3.9.16
Node:    v22.20.0
npm:     10.9.3
MongoDB: 8.2.0
```

## 🚀 How to Run the Application

### Option 1: Run Backend Only (Java API)
```powershell
# Navigate to backend directory
cd backend

# Set Java 25 as active JDK (if not already set)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"

# Run the Spring Boot application
mvn spring-boot:run
```
The API will be available at: **http://localhost:8080**

### Option 2: Run Frontend Only (React/Vite)
```powershell
# Navigate to frontend directory
cd frontend

# Start development server
npm run dev
```
The frontend will be available at: **http://localhost:5173** (or as shown in output)

### Option 3: Full Stack Development (Recommended)

**Terminal 1 - Backend API:**
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
mvn spring-boot:run
```

**Terminal 2 - Frontend Dev Server:**
```powershell
cd frontend
npm run dev
```

**Terminal 3 - MongoDB (if needed):**
```powershell
# Ensure MongoDB service is running
# Or run locally: mongod
```

## 📋 Available Commands

### Backend (Maven)
```bash
mvn clean package        # Build JAR
mvn spring-boot:run     # Run application
mvn test                # Run tests
mvn compile             # Compile only
```

### Frontend (npm)
```bash
npm run dev             # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build
npm run lint            # Run ESLint
```

## 🔧 Build Artifacts

- **Backend JAR**: `backend/target/ems-0.0.1-SNAPSHOT.jar`
- **Frontend Build**: `frontend/dist/` (after `npm run build`)

## ⚠️ Important Notes

1. **MongoDB Connection**: Ensure MongoDB service is running before starting the backend
   - Start service: `net start MongoDB` (requires admin)
   - Or run locally: `mongod`

2. **Port Conflicts**: 
   - Backend API: Port 8080
   - Frontend Dev: Port 5173 (default)
   - MongoDB: Port 27017

3. **JAVA_HOME**: Always ensure `JAVA_HOME` is set to Java 25 before running Maven
   ```powershell
   $env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
   ```

4. **Lombok Deprecation Warning**: You may see warnings about `sun.misc.Unsafe` from Lombok
   - This is a known issue and doesn't affect functionality
   - Consider upgrading Lombok to the latest version in the future

## 📊 Architecture

```
Employee Management System
├── Backend (Java/Spring Boot)
│   ├── API Endpoints: REST/JSON
│   ├── Authentication: JWT (JJWT)
│   ├── Database: MongoDB
│   └── Features: Employees, Departments, Designations, Activity Logs
│
└── Frontend (React/TypeScript)
    ├── UI Framework: React 18+
    ├── Styling: Tailwind CSS
    ├── Build Tool: Vite
    └── State: Context API
```

## ✨ Next Steps

1. **Production Build**:
   ```bash
   # Backend
   mvn clean package  # Creates ems-0.0.1-SNAPSHOT.jar
   
   # Frontend
   npm run build      # Creates dist/ folder
   ```

2. **Deployment**:
   - Backend: Deploy JAR to server with Java 25 installed
   - Frontend: Deploy dist/ folder to web server (Nginx, Apache, etc.)

3. **Environment Configuration**:
   - Update `backend/src/main/resources/application.properties` for production
   - Configure MongoDB connection string for your environment

---

**Upgrade Status**: ✅ Complete and Verified  
**Build Status**: ✅ Success  
**Ready for**: Development and Production
