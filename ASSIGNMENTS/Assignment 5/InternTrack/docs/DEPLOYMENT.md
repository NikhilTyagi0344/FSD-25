# InternTrack – Production Deployment Guide

InternTrack is deployed publicly using a single-origin Node.js + React architecture on **Render Free** paired with **MongoDB Atlas M0 Free** and **MongoDB GridFS**.

## 1. Verified Live Endpoints
- **Live Website (HTTPS):** https://nikhil-interntrack.onrender.com
- **Backend Health Endpoint:** https://nikhil-interntrack.onrender.com/api/health
- **Hosting Platform:** Render Free Web Service (`nikhil-interntrack`, Singapore / Southeast Asia)
- **Database Cluster:** MongoDB Atlas M0 Free (`InternTrackCluster`, AWS `ap-southeast-1`, Database: `interntrack_production`)

---

## 2. Render Service Configuration
- **Repository:** `https://github.com/NikhilTyagi0344/FSD-25`
- **Branch:** `main` (auto-deploy enabled)
- **Root Directory:** `ASSIGNMENTS/Assignment 5/InternTrack`
- **Runtime:** Node.js (`engines.node >= 20.0.0`)
- **Build Command:** `npm ci --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Instance Type:** Free (`$0/month`)

---

## 3. Environment Variables (Configured Securely in Render)

| Variable | Description |
|---|---|
| `NODE_ENV` | Set to `production` |
| `MONGO_URI` | MongoDB Atlas SRV connection string targeting `interntrack_production` |
| `JWT_SECRET` | Cryptographically random signing secret (not committed) |
| `COOKIE_SECRET` | Independent random cookie secret (not committed) |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | `https://nikhil-interntrack.onrender.com` |
| `CSRF_ENABLED` | `true` |
| `MAX_RESUME_SIZE_MB` | `2` |
| `ADMIN_EMAIL` | Administrator account identifier |
| `ADMIN_PASSWORD` | Strong unique administrator password (configured securely in Render) |
| `AUTO_SEED_IF_EMPTY` | `true` (runs idempotent initial demo seed only when `opportunities` is empty) |

---

## 4. MongoDB Atlas Free Security Hardening
- **Least-Privilege Database User:** `interntrack_app` granted ONLY `readWrite` permission on the `interntrack_production` database.
- **Network Access Allowlist:** Restricted strictly to Render's Singapore outbound CIDR blocks (`74.220.52.0/24` and `74.220.60.0/24`). Wildcard `0.0.0.0/0` access is intentionally disabled.
- **Persistent File Storage:** Student resumes (`<= 2 MB`, `%PDF-` signature validated) are persisted in MongoDB GridFS (`resumes.files` / `resumes.chunks`) and verified to survive Render service restarts.

---

## 5. Free-Tier Cold Start Behavior
On Render Free, idle instances spin down after inactivity and wake automatically on the next incoming HTTPS request (typically within 20–45 seconds). `/api/health` provides a fast readiness check for uptime verification.
