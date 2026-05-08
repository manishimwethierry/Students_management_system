# 🎓 Student Management System (MERN Stack)

A full-featured Student Management System built with MongoDB, Express.js, React, and Node.js.

## Features

- **Student Management** — Add, edit, delete, and search students with full profile info
- **Attendance Tracking** — Mark daily attendance per class/section, track Present/Absent/Late/Excused
- **Grade Management** — Record grades for quizzes, midterms, finals, assignments, and more
- **Reports** — Attendance reports, grade reports, and individual student report cards
- **Dashboard** — Visual charts for student distribution, grade breakdown, and attendance stats
- **User Management** — Admin and Teacher roles with JWT authentication
- **Pagination & Search** — All lists support filtering, searching, and pagination

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, React Router v6, Chart.js |
| Backend  | Node.js, Express.js               |
| Database | MongoDB, Mongoose                 |
| Auth     | JWT (JSON Web Tokens), bcryptjs   |
| Styling  | Custom CSS (no UI framework)      |

## Project Structure

```
student-management-system/
├── backend/
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Auth middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routes
│   ├── utils/             # Helpers
│   ├── server.js          # Entry point
│   ├── seed.js            # Database seeder
│   └── .env               # Environment variables
└── frontend/
    └── src/
        ├── components/    # Reusable UI components
        ├── context/       # React Context (Auth)
        ├── pages/         # Page components
        └── services/      # Axios API client
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd student-management-system/backend
npm install
```

Edit `.env` and set your `MONGO_URI` if needed.

```bash
# Seed the database with default users and sample data
node seed.js

# Start the backend server
npm run dev
```

Backend runs on **http://localhost:5000**

### 2. Frontend Setup

```bash
cd student-management-system/frontend
npm install
npm start
```

Frontend runs on **http://localhost:3000**

### Default Login Credentials

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@school.com       | admin123    |
| Teacher | teacher@school.com     | teacher123  |

## API Endpoints

### Auth
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | /api/auth/register    | Register user      |
| POST   | /api/auth/login       | Login              |
| GET    | /api/auth/me          | Get current user   |
| GET    | /api/auth/users       | List users (admin) |

### Students
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| GET    | /api/students         | List students      |
| POST   | /api/students         | Create student     |
| GET    | /api/students/:id     | Get student        |
| PUT    | /api/students/:id     | Update student     |
| DELETE | /api/students/:id     | Delete student     |

### Attendance
| Method | Endpoint                          | Description           |
|--------|-----------------------------------|-----------------------|
| GET    | /api/attendance                   | List records          |
| POST   | /api/attendance                   | Mark attendance       |
| PUT    | /api/attendance/:id               | Update record         |
| GET    | /api/attendance/student/:id       | Student attendance    |

### Grades
| Method | Endpoint                    | Description        |
|--------|-----------------------------|--------------------|
| GET    | /api/grades                 | List grades        |
| POST   | /api/grades                 | Add grade          |
| PUT    | /api/grades/:id             | Update grade       |
| DELETE | /api/grades/:id             | Delete grade       |
| GET    | /api/grades/student/:id     | Student grades     |

### Reports
| Method | Endpoint                      | Description           |
|--------|-------------------------------|-----------------------|
| GET    | /api/reports/dashboard        | Dashboard stats       |
| GET    | /api/reports/attendance       | Attendance report     |
| GET    | /api/reports/grades           | Grade report          |
| GET    | /api/reports/student/:id      | Student report card   |
