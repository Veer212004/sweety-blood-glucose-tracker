# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that allows users to securely record, manage and analyse their daily glucose readings.

## Live Deployment

- [Live application (Vercel)](https://sweety-blood-glucose-tracker-zeta.vercel.app)
- [Backend API (Render)](https://sweety-blood-glucose-tracker-g158.onrender.com)
- [Source code (GitHub)](https://github.com/Veer212004/sweety-blood-glucose-tracker)

The backend uses Neon PostgreSQL. Free-tier hosting may take a short time to respond after inactivity.

## Demo Credentials

- **Email:** `demo@sweety.test`
- **Password:** `Demo@1234`

The seed script creates a demo account with sample readings. Use fictional data only in the shared demo account.

## Features

- User registration and login with JWT authentication and bcrypt password hashing
- User-specific glucose readings with create, view, update and delete operations
- Four predefined daily time slots: morning (fasting), after breakfast, after lunch and after dinner
- Glucose value and date validation, duplicate prevention
- Daily, month-to-date and previous-month reports
- Highest, lowest, average and total reading statistics
- Monthly glucose line chart and pagination
- Docker Compose support for PostgreSQL

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Authentication | JWT, bcrypt |
| Data visualization | Recharts |
| Testing | Node.js Test Runner, Supertest |
| Infrastructure | Docker Compose, Vercel, Render |

## Project Architecture

```mermaid
flowchart LR
    A[React / Vercel] -->|HTTPS REST API| B[Express / Render]
    B --> C[JWT authentication middleware]
    C --> D[(PostgreSQL / Neon)]
```

Protected API requests pass through JWT authentication middleware before accessing user-specific data.

## Prerequisites

- Node.js 22 or later
- npm
- PostgreSQL, Docker or a cloud PostgreSQL database such as Neon

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Veer212004/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker/sweety
```

All subsequent project-root commands assume you are in the `sweety` directory.

### 2. Environment configuration

Copy `.env.example` to `.env` in the project root.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Configure the backend variables:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
PORT=4000
APP_TIMEZONE=Asia/Kolkata
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

For local frontend development, leave `VITE_API_URL` unset or empty in `client/.env`; the Vite development proxy forwards `/api` requests to the backend. Never commit actual `.env` files or secrets.

### 3. Database configuration

Choose one option:

**Option A: Docker**

```bash
docker compose up -d
```

Ensure `DATABASE_URL` matches the Docker database credentials and port.

**Option B: Cloud PostgreSQL**

Create a Neon or other PostgreSQL database and update `DATABASE_URL` in `.env` with its connection string.

**Option C: Local PostgreSQL**

Create a local PostgreSQL database and configure its connection string in `.env`.

### 4. Backend setup

From the project root:

```bash
cd server
npm install
npm run db:setup
npm run seed
npm run dev
```

Backend: http://localhost:4000

The setup script initializes the database schema, and the seed script creates the demo user and sample readings.

### 5. Frontend setup

Open a second terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Backend health check |
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate a user |
| GET | /readings | Retrieve user readings |
| POST | /readings | Create a reading |
| PUT | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |
| GET | /reports/daily | Daily report |
| GET | /reports/month-to-date | Month-to-date report |
| GET | /reports/monthly | Previous-month report |

Protected endpoints require `Authorization: Bearer <token>`.

The readings endpoint supports pagination and date filtering through `page`, `limit`, `from` and `to`. Report endpoints accept a `date` query parameter in `YYYY-MM-DD` format.

## Validation Rules

- Glucose values must be integers between 40 and 600 mg/dL, inclusive.
- Date, time slot and glucose value are mandatory.
- Future dates are not permitted.
- Only one reading per time slot per day is allowed, with a maximum of four readings per day.
- Users can only access their own readings.

## Reporting Logic

| Report | Date range |
|---|---|
| Daily | Selected date only |
| Month-to-date | First day of selected month through selected date |
| Previous-month | Entire calendar month preceding selected date |

Reports display highest, lowest, average (rounded to one decimal place) and total reading count. Daily reports also list individual time-slot readings. Empty reports display a no-readings state.

## Testing

From the project root:

```bash
cd server
npm test
```

The PostgreSQL database must be running and initialized. Use a dedicated test database to avoid affecting production or important data.

### Automated Test Results

| Test | Result |
|---|---|
| Duplicate readings, privacy and reports | Passed |
| Boundary values | Passed |
| Invalid input validation | Passed |
| Report date ranges | Passed |

Recorded result: **4 tests passed, 0 failed.**

## Production Build and Deployment

Build the frontend from the project root:

```bash
cd client
npm install
npm run build
npm run preview
```

The optimized frontend build is generated in `client/dist`. For a functional preview, configure `VITE_API_URL` before building and allow the preview origin in backend CORS if needed.

### Render — Backend

| Setting | Value |
|---|---|
| Service type | Web Service |
| Branch | main |
| Root directory | sweety/server |
| Build command | npm install |
| Start command | npm start |

Configure `DATABASE_URL`, `JWT_SECRET`, `APP_TIMEZONE` and `CLIENT_URL` in Render. Set `CLIENT_URL` to `https://sweety-blood-glucose-tracker-zeta.vercel.app` without a trailing slash. Render supplies the production port automatically.

### Vercel — Frontend

| Setting | Value |
|---|---|
| Framework | Vite |
| Root directory | sweety/client |
| Build command | npm run build |
| Output directory | dist |

Set the production environment variable:

```env
VITE_API_URL=https://sweety-blood-glucose-tracker-g158.onrender.com
```

Redeploy the frontend after changing build-time environment variables. The backend URL must not include an `/api` suffix. Initialize the production database before using the deployed application.

## Application Screenshots

### 1. User Registration
![User registration](Screenshot/screenshots01-registration.png.png)

### 2. User Login
![User login](Screenshot/screenshots02-login.png.png)

### 3. Add Glucose Reading
![Add reading](Screenshot/screenshots04-add-reading.png.png)

### 4. Edit Glucose Reading
![Edit reading](Screenshot/screenshots05-edit-reading.png.png)

### 5. Input Validation
![Validation example 1](Screenshot/screenshots06-validation1.png.png)

![Validation example 2](Screenshot/screenshots06-validation2.png.png)

### 6. Month-to-Date Report
![Month-to-date report](Screenshot/screenshots08-month-to-date.png.png)

### 7. Previous-Month Report
![Previous-month report](Screenshot/screenshots09-monthly-report.png.png)

### 8. Automated Backend Testing
![Backend test results](Screenshot/screenshots11-test-results.png.png)

### 9. Production Deployment
![Successful deployment](Screenshot/screenshot-Deployment.png.png)

## Notes

### Assumptions

- PostgreSQL is used as the primary database, as specified in the assignment.
- Backend date validation uses `APP_TIMEZONE`, defaulting to Asia/Kolkata; the frontend date helper uses the browser's local timezone.
- A database-level unique constraint prevents duplicate readings for the same user, date and time slot.
- Month-to-date reports include readings from the first day of the selected month through the selected date.
- The application is intended for glucose tracking and is not a medical diagnostic tool.

### Future Improvements

- HttpOnly cookie-based authentication and login rate limiting
- Frontend automated testing using React Testing Library
- Dedicated automated test database configuration
- Consistent frontend and backend timezone handling
- Redis caching for report queries
- Doctor and patient role-based access
- Background jobs using BullMQ
- Frontend bundle optimization

## Developer

**Veeresh Hedderi**

[GitHub](https://github.com/Veer212004)
