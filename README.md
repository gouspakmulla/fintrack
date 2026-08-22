# FinTrack: Personal Finance Application

A secure, responsive, and robust personal finance tracker built with Node.js, Express, Prisma, Neon PostgreSQL, and React.

## Architecture

- **Backend**: Express.js with Prisma ORM.
- **Database**: Lakebase PostgreSQL hosted on Neon.
- **Frontend**: Vite + React + TypeScript, with a Vanilla CSS design system (Dark Mode, Glassmorphism).
- **Authentication**: JWT stored securely within HttpOnly cookies to prevent XSS attacks.

## Security Features
- Strict session management and automatic bounce for unauthenticated users.
- Tenant isolation mapping every database query securely to the verified JWT session ID (`req.user.id`).
- Protection against client `userId` injections.
- Prevention of cross-tenant resource extraction or corruption.
- Strict numeric decimal constraints handling financial bounds explicitly without JS Float drifts.

## Running Locally

### 1. Prerequisites
- Node.js (v18+)
- Postgres Database (Neon recommended)

### 2. Environment Setup
Copy the `.env.example` file in the `backend` directory to `.env` and fill out your variables:
```bash
cp backend/.env.example backend/.env
```

### 3. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npm run build
npm start
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run build
npm run preview
# Or for development: npm run dev
```

## Deployment Status
**BLOCKED — provider credentials/access unavailable.**

The repository is configured and production-ready for deployment to any Node.js & Static Site hosting providers (e.g. Render, Railway, Vercel). Deployment requires provisioning a Cloud Postgres instance, setting `DATABASE_URL`, `JWT_SECRET`, and mapping `VITE_API_URL` to the backend.

## API Documentation
The API strictly returns standard HTTP codes:
- `200/201`: Success Operations
- `400`: Validation failure (via Zod)
- `401`: Missing or Invalid Authentication
- `404`: Entity missing or belonging to a different user securely
- `409`: Duplicate record constraint intercepted

### Routes
- `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- `/api/categories` (CRUD)
- `/api/transactions` (CRUD, filtering, sorting)
- `/api/budgets` (CRUD)
- `/api/dashboard/summary` (Aggregated numerical metrics)
