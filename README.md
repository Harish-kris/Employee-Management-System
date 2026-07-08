# PeopleCore Enterprise

> **Enterprise Workforce Management Platform**

![Java](https://img.shields.io/badge/Java-25-orange?style=for-the-badge&logo=openjdk)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

PeopleCore Enterprise is a full-stack enterprise employee management system built to streamline workforce administration across an organization. It provides a centralized platform for managing employees, users, departments, designations, authentication, role-based access control, dashboard analytics, activity logs, and export-ready reporting workflows.

The project follows modern enterprise architecture with a React + TypeScript frontend, a Spring Boot REST API backend, JWT-secured access, and MongoDB persistence. It is suitable for real-world business environments, academic submissions, and professional portfolio demonstrations.

## ✨ Key Features

| Area | Capabilities |
| --- | --- |
| Authentication | JWT authentication, protected routes, secure API access |
| Authorization | Role-based access control for administrators, HR managers, department managers, and employees |
| Employee Management | Create, read, update, delete, search, filter, paginate, map users, update salary, update designations |
| User Management | User CRUD, profile access, password changes, role updates, account status management |
| Organization Setup | Department management and designation management |
| Analytics | Professional dashboard with workforce metrics and visual summaries |
| Logs & Auditing | Activity log tracking for operational visibility |
| Reporting | CSV, Excel, and PDF export-ready backend utilities |
| User Experience | Responsive enterprise UI, responsive tables, form validation, toast notifications, light/dark theme support |
| API Design | RESTful APIs with layered Spring Boot architecture |
| Database | MongoDB integration using Spring Data MongoDB |

## 🧰 Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | React.js, TypeScript, Vite, Tailwind CSS, React Router DOM, Axios, React Hook Form, TanStack Table, Framer Motion, React Icons, React Hot Toast |
| Backend | Java, Spring Boot, Spring Security, Spring Data MongoDB, Spring Validation, Lombok, Maven, JWT Authentication, RESTful APIs |
| Database | MongoDB |
| Development Tools | Git, GitHub, Visual Studio Code, IntelliJ IDEA, MongoDB Compass, Postman |

## 🏗️ System Architecture

```text
Frontend (React + TypeScript)
        |
        v
REST API (Axios HTTP Client)
        |
        v
Spring Boot Backend
        |
        v
MongoDB Database
```

### Backend Layered Architecture

```text
Controller Layer
      |
      v
Service Layer
      |
      v
Repository Layer
      |
      v
MongoDB Collections
```

The frontend handles routing, forms, tables, dashboards, authentication state, and user interactions. The backend exposes secure REST APIs, validates requests, applies business logic through services, persists data through repositories, and protects endpoints with Spring Security and JWT.

## 📁 Project Structure

```text
Employee/
|-- backend/
|   |-- pom.xml
|   |-- src/
|   |   |-- main/
|   |   |   |-- java/com/enterprise/ems/
|   |   |   |   |-- EmsApplication.java
|   |   |   |   |-- config/
|   |   |   |   |-- controller/
|   |   |   |   |-- dto/
|   |   |   |   |-- exception/
|   |   |   |   |-- model/
|   |   |   |   |-- repository/
|   |   |   |   |-- service/
|   |   |   |   |-- util/
|   |   |   |-- resources/
|   |   |       |-- application.properties
|   |-- target/
|
|-- frontend/
|   |-- package.json
|   |-- vite.config.ts
|   |-- tailwind.config.js
|   |-- index.html
|   |-- public/
|   |   |-- favicon.svg
|   |   |-- icons.svg
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- App.tsx
|   |   |-- main.tsx
|   |   |-- index.css
|
|-- README.md
|-- SETUP_GUIDE.md
|-- QUICK_REFERENCE.md
|-- BACKEND_DATABASE_SETUP.md
|-- AUTHENTICATION_FIX_GUIDE.md
|-- CONFIGURATION_SUMMARY.md
```

## 🗄️ Database Collections

| Collection | Purpose |
| --- | --- |
| `users` | Stores application user accounts, roles, credentials, profile metadata, and account status |
| `employees` | Stores employee records, contact information, department, designation, salary, employment status, and user mapping |
| `departments` | Stores department names and organization-level department information |
| `designations` | Stores job titles and designation metadata |
| `activityLogs` | Stores system activity records for audit and operational tracking |

## 🔐 Authentication Flow

```text
User submits credentials
        |
        v
POST /api/auth/login
        |
        v
Backend validates username and password
        |
        v
JWT token is generated
        |
        v
Frontend stores token and authenticated user context
        |
        v
Axios sends Authorization: Bearer <token>
        |
        v
Spring Security validates JWT for protected API requests
```

## 👥 User Roles

| Role | Permissions |
| --- | --- |
| Administrator | Full platform access, user management, employee management, department and designation administration, activity logs, dashboard analytics, and role/status updates |
| HR Manager | Employee operations, organizational records, dashboard analytics, activity logs, and HR reporting workflows |
| Department Manager | Department-level visibility and employee oversight aligned with business needs |
| Employee | Authenticated profile access and limited self-service workflows |

## 🖼️ Screenshots

Add screenshots to a `docs/screenshots/` directory and update the links below.

| Screen | Preview |
| --- | --- |
| Login Page | `docs/screenshots/login-page.png` |
| Dashboard | `docs/screenshots/dashboard.png` |
| Employee Management | `docs/screenshots/employee-management.png` |
| User Management | `docs/screenshots/user-management.png` |
| Department Management | `docs/screenshots/department-management.png` |
| Reports | `docs/screenshots/reports.png` |
| Activity Logs | `docs/screenshots/activity-logs.png` |

## ⚙️ Installation Guide

### Prerequisites

Install the following before running the project:

| Tool | Recommended Use |
| --- | --- |
| Java | Backend runtime and compilation |
| Maven | Backend dependency management and build |
| Node.js | Frontend runtime and package scripts |
| MongoDB | Local database |
| Git | Version control |

### Clone the Repository

```bash
git clone <repository-url>
cd Employee
```

## 🚀 Backend Setup

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend runs by default at:

```text
http://localhost:8080
```

## 💻 Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The Vite development server runs by default at:

```text
http://localhost:5173
```

## 🍃 MongoDB Configuration

The backend is configured to use a local MongoDB database:

```properties
spring.data.mongodb.uri=mongodb://127.0.0.1:27017/ems
```

To run locally:

1. Start MongoDB on your machine.
2. Ensure MongoDB is listening on `127.0.0.1:27017`.
3. Use MongoDB Compass to inspect the `ems` database.
4. Update `backend/src/main/resources/application.properties` if your MongoDB URI is different.

## 🔌 API Endpoints

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Authenticate user and return JWT | Public |
| `GET` | `/api/dashboard/stats` | Fetch dashboard analytics | Authenticated |
| `GET` | `/api/employees` | List employees | Authenticated |
| `GET` | `/api/employees/{id}` | Get employee by ID | Authenticated |
| `GET` | `/api/employees/emp-id/{employeeId}` | Get employee by employee code | Authenticated |
| `POST` | `/api/employees` | Create employee | Authenticated |
| `PUT` | `/api/employees/{id}` | Update employee | Authenticated |
| `DELETE` | `/api/employees/{id}` | Delete employee | Authenticated |
| `PUT` | `/api/employees/{id}/salary` | Update employee salary | Authenticated |
| `PUT` | `/api/employees/{id}/designation` | Update employee designation | Authenticated |
| `POST` | `/api/employees/{id}/map-user` | Map employee to user account | Authenticated |
| `POST` | `/api/employees/{id}/unmap-user` | Remove employee-user mapping | Authenticated |
| `GET` | `/api/employees/export/{format}` | Export employees as CSV, Excel, or PDF | Authenticated |
| `GET` | `/api/users` | List users | Administrator |
| `GET` | `/api/users/{id}` | Get user by ID | Administrator |
| `GET` | `/api/users/profile` | Fetch current user profile | Authenticated |
| `POST` | `/api/users` | Create user | Administrator |
| `PUT` | `/api/users/{id}` | Update user | Administrator |
| `DELETE` | `/api/users/{id}` | Delete user | Administrator |
| `POST` | `/api/users/change-password` | Change password | Authenticated |
| `PUT` | `/api/users/{id}/status` | Update user status | Administrator |
| `PUT` | `/api/users/{id}/role` | Update user role | Administrator |
| `GET` | `/api/departments` | List departments | Authenticated |
| `GET` | `/api/departments/{id}` | Get department by ID | Authenticated |
| `POST` | `/api/departments` | Create department | Authenticated |
| `PUT` | `/api/departments/{id}` | Update department | Authenticated |
| `DELETE` | `/api/departments/{id}` | Delete department | Authenticated |
| `GET` | `/api/designations` | List designations | Authenticated |
| `GET` | `/api/designations/{id}` | Get designation by ID | Authenticated |
| `POST` | `/api/designations` | Create designation | Authenticated |
| `PUT` | `/api/designations/{id}` | Update designation | Authenticated |
| `DELETE` | `/api/designations/{id}` | Delete designation | Authenticated |
| `GET` | `/api/activity-logs` | List activity logs | Administrator, HR Manager |

## 🧭 Future Enhancements

| Enhancement | Purpose |
| --- | --- |
| Attendance Management | Track daily attendance, work hours, and attendance summaries |
| Leave Management | Request, approve, reject, and monitor employee leaves |
| Payroll | Automate salary processing, deductions, and payslip generation |
| Recruitment | Manage candidates, interviews, and onboarding pipelines |
| Performance Management | Track goals, appraisals, and performance reviews |
| Employee Documents | Upload and manage employee-related files |
| Notifications | In-app alerts for important workflow events |
| Email Integration | Send account, HR, and workflow notifications |
| Docker | Containerize frontend, backend, and database services |
| CI/CD | Automate build, test, and deployment pipelines |
| Cloud Deployment | Deploy to cloud platforms for production use |
| Mobile Application | Extend self-service features to mobile users |

## 🧩 Challenges Solved

- Implemented secure JWT-based authentication across a full-stack architecture.
- Designed role-based access control to separate administrator, HR, manager, and employee workflows.
- Built reusable backend layers using controllers, services, repositories, DTOs, and exception handling.
- Integrated MongoDB persistence with Spring Data MongoDB models and repositories.
- Created export-ready backend utilities for reporting workflows.
- Developed a responsive React dashboard with modern forms, tables, routing, and toast feedback.
- Centralized API communication through Axios for cleaner frontend service integration.

## 🎓 Learning Outcomes

- Full-stack enterprise application design using React, TypeScript, Spring Boot, and MongoDB.
- REST API design, DTO usage, validation, and layered backend architecture.
- JWT authentication and Spring Security configuration.
- Role-based authorization and protected frontend routes.
- Professional dashboard UI development with reusable components.
- CRUD workflow implementation across frontend, backend, and database layers.
- Practical debugging, API testing, and database inspection using Postman and MongoDB Compass.

## 🤝 Contributing Guidelines

Contributions are welcome. Follow these steps to contribute:

1. Fork the repository on GitHub.
2. Clone your fork locally.

```bash
git clone <your-fork-url>
cd Employee
git checkout -b feature/your-feature-name
```

After making changes:

```bash
git add .
git commit -m "Add your clear commit message"
git push origin feature/your-feature-name
```

Then open a pull request with a clear description of the change, testing notes, and screenshots when relevant.

## 📄 License

This project is licensed under the MIT License.

```text
MIT License

Copyright (c) 2026 PeopleCore Enterprise

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 👤 Author

| Field | Details |
| --- | --- |
| Name | Your Name |
| GitHub | `https://github.com/your-username` |
| LinkedIn | `https://linkedin.com/in/your-profile` |
| Email | `your.email@example.com` |

## 🏷️ Repository Topics

```text
employee-management-system
react
typescript
spring-boot
java
mongodb
jwt
tailwindcss
vite
rest-api
full-stack
enterprise
hrms
dashboard
authentication
rbac
```
