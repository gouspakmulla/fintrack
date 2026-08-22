# Personal Finance Tracker - Backend

This is the Node.js / Express backend for the Personal Finance Tracker application.

## Getting Started

1. Copy `.env` to a secure location, or just update the values directly in `.env`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Update `DATABASE_URL` in `.env` to point to a valid PostgreSQL database.
4. Run migrations:
   ```bash
   npx prisma db push
   ```
5. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```
6. Start development server:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev`: Starts the application in development mode with `ts-node-dev`.
- `npm run build`: Compiles TypeScript to JavaScript in the `dist` directory.
- `npm run start`: Runs the compiled application.
