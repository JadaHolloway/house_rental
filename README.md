# House Rental

A full-stack residential property management system with role-based access for **residents**, **property managers**, and **maintenance workers**. Built with a Node.js/Express REST API, React frontend, and MySQL database.

## Features

**Residents**
- View dashboard: unit details, lease, and outstanding balance
- Make payments and view payment history
- Submit and track maintenance requests
- Book and manage appointments
- Message property managers
- View payment analytics

**Property Managers**
- Manage residents, units, maintenance workers, and PM accounts
- Create and bulk-post bills across units
- View occupancy, revenue, and messaging analytics
- Manage appointments and respond to messages

**Maintenance Workers**
- Browse open maintenance requests
- Accept and complete assigned jobs
- Track timesheets

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 5 |
| Frontend | React 19, Vite 7 |
| Routing | React Router DOM 7 |
| Database | MySQL 8 (mysql2/promise) |
| Auth | JWT (jsonwebtoken) + bcrypt |
| HTTP Client | Axios |
| Styling | CSS Modules |

## Project Structure

```
house_rental/
├── backend/
│   ├── server.js              # Express app entry point (port 3000)
│   ├── db.js                  # MySQL connection pool
│   ├── routes/                # Route definitions per role
│   ├── controllers/           # Request handlers
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT verification
│   └── config/                # Database query modules per feature
│
└── frontend/
    ├── src/
    │   ├── main.jsx           # App entry — error boundary, protected routes
    │   ├── api.js             # Axios instance with JWT interceptor
    │   ├── routes/            # Role-based page layouts
    │   └── components/
    │       └── pages/         # Feature pages per role
    └── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+
- MySQL 8.0+

### 1. Database setup

Create a MySQL database:

```sql
CREATE DATABASE house_rental;
```

Then run the schema initialization scripts (located in `backend/config/`).

### 2. Backend

Create `backend/.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=house_rental
JWT_SECRET=your_jwt_secret
PORT=3000
```

Install dependencies and start:

```bash
cd backend
npm install
node server.js
```

The API runs on `http://localhost:3000`.

### 3. Frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Install dependencies and start:

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

## Authentication & Roles

Users log in via `/api/auth/login` and receive a JWT. The token is stored in `localStorage` and attached to every API request via an Axios interceptor. Role-based routing is handled in `main.jsx`:

| Role ID | Role | Landing route |
|---|---|---|
| 1 | Property Manager | `/manager` |
| 2 | Maintenance Worker | `/maintenance` |
| 3 | Resident | `/resident` |

## API Overview

| Prefix | Description |
|---|---|
| `POST /api/auth/signup` | Register a new resident |
| `POST /api/auth/login` | Authenticate and receive JWT |
| `GET/POST /api/res/*` | Resident endpoints (payments, maintenance, messages, appointments, analytics) |
| `GET/POST/DELETE /api/pm/*` | Property manager endpoints (residents, units, billing, workers, analytics) |
| `GET/PUT /api/maintenance/*` | Maintenance worker endpoints (open/assigned jobs) |
| `GET/POST /api/bookings/*` | Appointment booking |
| `GET/POST/PATCH /api/messages/*` | Messaging |
