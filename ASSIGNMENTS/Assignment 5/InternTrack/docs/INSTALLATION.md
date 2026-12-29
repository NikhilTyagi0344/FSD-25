# InternTrack – Installation & Local Development Guide

## Prerequisites
- **Node.js:** v20.0.0 or higher (tested on Node v26.15.1)
- **npm:** v10+ (workspaces enabled)
- **MongoDB Community Server:** Running locally on `127.0.0.1:27017` (or a valid MongoDB Atlas URI)

## Step-by-Step Setup

1. **Navigate to the InternTrack directory:**
   ```bash
   cd "ASSIGNMENTS/Assignment 5/InternTrack"
   ```

2. **Install all workspace dependencies (`client` and `server`):**
   ```bash
   npm install
   ```

3. **Create a `.env` file from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET`, `COOKIE_SECRET`, and optionally `ADMIN_EMAIL` / `ADMIN_PASSWORD` inside `.env` (never commit `.env`).

4. **Seed the local database (`mongodb://127.0.0.1:27017/interntrack`):**
   ```bash
   npm run seed
   ```
   This idempotently populates 12 fictional companies, 40 internships, 15 placement drives, 15 sample student profiles with GridFS resumes, sample applications, interviews, notifications, and 1 configured administrator.

5. **Run in Development Mode:**
   ```bash
   npm run dev
   ```
   - Frontend (Vite): `http://localhost:5175`
   - Backend (Express API): `http://localhost:5002`

6. **Run Automated Tests:**
   ```bash
   npm test
   ```

7. **Build & Run Production Mode Locally:**
   ```bash
   npm run build
   npm start
   ```
   Serves both the compiled React SPA and `/api/*` endpoints from `http://localhost:5002`.
