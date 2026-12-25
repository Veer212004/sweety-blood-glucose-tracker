# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that allows users to securely record, manage and analyse their daily glucose readings.

## Features

- User registration and login
- JWT-based authentication
- Secure password hashing using bcrypt
- User-specific glucose readings
- Create, view, update and delete readings
- Four predefined daily time slots
- Glucose value and date validation
- Duplicate reading prevention
- Daily, month-to-date and previous-month reports
- Highest, lowest, average and total reading statistics
- Monthly glucose line chart
- Pagination
- Docker Compose support for PostgreSQL

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| Data visualization | Recharts |
| Testing | Node.js Test Runner |
| Infrastructure | Docker Compose |

## Project Architecture

React Frontend → Express REST API → PostgreSQL Database

Protected API requests pass through JWT authentication middleware before accessing user-specific data.

## Prerequisites

- Node.js 22 or later
- npm
- PostgreSQL, Docker or a cloud PostgreSQL database such as Neon

## Installation and Setup

### 1. Environment configuration

Copy `.env.example` to `.env` in the project root.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For Linux or macOS:

```bash
cp .env.example .env
```

Configure the following environment variables:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
PORT=4000
APP_TIMEZONE=Asia/Kolkata
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Database configuration

Choose one of the following options.

**Option A: Docker**

```bash
docker compose up -d
```

**Option B: Cloud PostgreSQL**

Create a PostgreSQL database using Neon or another PostgreSQL provider and update `DATABASE_URL` in the `.env` file.

**Option C: Local PostgreSQL**

Create a local PostgreSQL database and configure its connection string in `.env`.

### 3. Backend setup

From the project root:

```bash
cd server
npm install
npm run db:setup
npm run seed
npm run dev
```

Backend: http://localhost:4000

### 4. Frontend setup

Open a second terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173

## Demo Credentials

Available after running the seed script.

- Email: demo@sweety.test
- Password: Demo@1234

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate a user |
| GET | /readings | Retrieve user readings |
| POST | /readings | Create a reading |
| PUT | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |
| GET | /reports/daily | Daily report |
| GET | /reports/month-to-date | Month-to-date report |
| GET | /reports/monthly | Previous-month report |

Protected endpoints require an Authorization header containing a valid Bearer token.

The readings endpoint supports pagination and date filtering using `page`, `limit`, `from` and `to` query parameters.

Report endpoints accept a `date` query parameter.

## Validation Rules

- Glucose values must be integers between 40 and 600 mg/dL.
- Date, time slot and glucose value are mandatory.
- Future dates are not permitted.
- Only one reading per time slot per day is allowed.
- A maximum of four readings per day is permitted.
- Users can only access their own readings.

## Testing

From the project root:

```bash
cd server
npm test
```

The PostgreSQL database must be running and initialized.

Use a dedicated test database to avoid affecting important data.

### Automated Test Results

| Test | Result |
|---|---|
| Duplicate readings, privacy and reports | Passed |
| Boundary values | Passed |
| Invalid input validation | Passed |
| Report date ranges | Passed |

Total: 4 tests passed, 0 failed.

## Production Build

From the project root:

```bash
cd client
npm run build
npm run preview
```

The optimized frontend build is generated in the `client/dist` directory.

## Assumptions

- PostgreSQL is used as the primary database instead of MongoDB, as specified in the assignment.
- The application's current date is determined using `APP_TIMEZONE`, which defaults to Asia/Kolkata.
- A database-level unique constraint prevents duplicate readings for the same user, date and time slot.
- Month-to-date reports include readings from the first day of the selected month through the selected date.
- The application is intended for glucose tracking and is not a medical diagnostic tool.

## Future Improvements

- HttpOnly cookie-based authentication
- Login rate limiting
- Frontend automated testing using React Testing Library
- Dedicated automated test database configuration
- Redis caching for report queries
- Doctor and patient role-based access
- Background jobs using BullMQ
- Frontend bundle optimization

## Developer

Veeresh Hedderi