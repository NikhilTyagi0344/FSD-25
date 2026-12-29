# InternTrack – Student Internship and Placement Management Portal
## Academic Project Report

**Author:** Nikhil Tyagi  
**Repository:** https://github.com/NikhilTyagi0344/FSD-25  
**Source Folder:** `ASSIGNMENTS/Assignment 5/InternTrack`  
**Live Deployment:** https://nikhil-interntrack.onrender.com  
**Backend Health Endpoint:** https://nikhil-interntrack.onrender.com/api/health  

---

## 1. Project Abstract
InternTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Student Internship and Placement Management Portal designed to centralize campus recruitment workflows. Students can build verified academic profiles, manage multiple PDF resumes in MongoDB GridFS, discover internships and placement drives with multi-criteria filters and explainable profile-alignment recommendations, submit eligibility-checked applications, withdraw pending applications, bookmark roles, and track interview schedules in Indian Standard Time (IST). Placement administrators receive a separate role-protected dashboard to manage organizations, publish opportunities, inspect authorized candidate resumes, update application stages, schedule conflict-free interviews, monitor placement analytics with MongoDB aggregation pipelines, and export sanitized CSV reports. The system is publicly deployed on Render Free paired with a restricted MongoDB Atlas M0 Free cluster.

---

## 2. Introduction
Campus internship and placement coordination often relies on disconnected Google Forms, spreadsheets, and email announcements. Students miss deadlines or apply to roles without knowing eligibility thresholds, while placement teams spend excessive manual effort tracking resume links, shortlists, and overlapping interview slots. InternTrack replaces those fragmented workflows with a unified, role-based single-origin web platform backed by persistent cloud storage.

---

## 3. Problem Statement
Educational institutions lack a cohesive, privacy-conscious, zero-cost portal that:
1. Automatically verifies student academic eligibility (CGPA, branch, graduation year, and deadline) on the backend before accepting applications.
2. Stores student PDF resumes securely outside ephemeral web server disks and blocks unauthorized public URL access.
3. Prevents duplicate student accounts, duplicate job applications, duplicate notifications, and overlapping interview schedules.
4. Gives placement administrators aggregated real-time analytics and auditability without commercial software subscriptions.

---

## 4. Objectives
- Implement a complete MERN web application with separate Student and Placement Administrator workspaces across 34 functional routes.
- Enforce strong authentication and web security (`bcrypt`, JWT in `httpOnly` cookies, CSRF double-submit verification, Helmet headers, CORS restrictions, and rate limiting).
- Persist PDF resumes (`<= 2 MB`, `%PDF-` signature validated) in MongoDB GridFS so files survive server restarts.
- Provide an explainable 6-factor recommendation engine using deterministic server-side scoring without paid AI APIs.
- Verify application correctness using Vitest, Supertest, React Testing Library, and cross-viewport browser checks (`375px`–`1920px`).
- Deploy publicly on Render Free + MongoDB Atlas M0 Free and verify end-to-end production behavior.

---

## 5. Existing System vs. Proposed System
- **Existing Manual Workflow:** Fragmented spreadsheets, static shared drive resume links exposed publicly, manual eligibility checking, repeated announcement emails, and no live timeline tracking for students.
- **Proposed InternTrack System:** Centralized MongoDB collections with compound unique indexes, authenticated private GridFS PDF streaming, automated server-side eligibility enforcement, deduplicated in-app notifications, 5-stage visual progress timelines, IST interview scheduling with conflict detection, and real-time Recharts analytics.

---

## 6. Software & Hardware Requirements
### Software Requirements
- **Runtime & Backend:** Node.js (`>= 20.0.0`, verified on v26.15.1), Express.js (`^4.21.2`), Mongoose (`^8.9.5`)
- **Frontend:** React (`^19.0.0`), Vite (`^7.x`), Tailwind CSS (`^4.0.6`), React Router (`^7.1.5`), Axios, Zustand, React Hook Form, Recharts, Framer Motion, Lucide React, React Hot Toast
- **Database & Storage:** MongoDB Community Server 9.0 (local dev) / MongoDB Atlas M0 Free + GridFS (production)
- **Testing & Tooling:** Vitest (`^3.0.5`), Supertest (`^7.0.0`), React Testing Library (`^16.2.0`), jsdom

### Hardware Requirements (Development & Testing)
- Modern 64-bit processor, minimum 4 GB RAM (8 GB recommended for concurrent Vite + Node + MongoDB + browser testing), 1 GB free disk space, and internet connectivity for MongoDB Atlas and Render deployment.

---

## 7. Technology Stack
InternTrack adopts a modular npm-workspaces monorepo (`client/` and `server/`). In production, Express serves the compiled React Vite bundle (`client/dist`) and mounts REST APIs under `/api/*` on the same origin, eliminating cross-domain cookie friction.

---

## 8. System Architecture
InternTrack follows a three-tier single-origin architecture:
- **Client Tier:** React 19 SPA with Tailwind CSS v4 light/dark theming, Zustand state stores, and Axios CSRF interceptor.
- **Application Server Tier:** Node.js + Express running on Render Free (`0.0.0.0:$PORT`) with Helmet, CORS, rate limiters, JWT cookie middleware, domain services, and `/api/health`.
- **Database Tier:** MongoDB Atlas M0 Free (`interntrack_production`) storing 9 Mongoose collections and the `resumes` GridFS bucket, accessible strictly from Render's Singapore outbound CIDRs.

See `docs/diagrams/system-architecture.svg` and `docs/diagrams/data-flow.svg`.

---

## 9. Database Design
Nine structured collections (`users`, `companies`, `opportunities`, `applications`, `interviews`, `savedopportunities`, `notifications`, `feedbacks`, `activitylogs`) plus GridFS (`resumes.files`, `resumes.chunks`) enforce relational integrity via ObjectId references and unique compound indexes. See `docs/DATABASE.md` and `docs/diagrams/database-er.svg`.

---

## 10. Module Descriptions
1. **Authentication & Authorization Module:** Handles student registration (blocking public admin signup), student/admin login, password strength evaluation, password updates, session persistence, and role guards.
2. **Opportunity Discovery Module:** Manages 12 career categories across internships and placement drives with debounced keyword search, autocomplete suggestions, multi-criteria filters, pagination, and eligible-only filtering.
3. **Resume Management Module (GridFS):** Handles PDF uploads (`<= 2 MB`), `%PDF-` signature validation, multi-version storage, default selection, replacement, deletion, and private streaming.
4. **Application & Eligibility Module:** Validates CGPA, branch, batch, and deadline server-side, prevents duplicate submissions, renders a 5-stage progress timeline, and supports pending withdrawal.
5. **Recommendation Scoring Engine:** Evaluates Skills (40%), Preferred Role (20%), Academics (15%), Location (10%), Work Mode (10%), and Freshness (5%) transparently.
6. **Interview Scheduling & Notification Module:** Enforces student time-slot overlap checks, formats schedules in IST, and dispatches deduplicated notifications.
7. **Admin Analytics & CSV Export Module:** Runs MongoDB aggregation pipelines for branch, status, category, company, and skill demand charts alongside sanitized CSV downloads.

See `docs/diagrams/use-case.svg` and `docs/API.md`.

---

## 11. Implementation & Verification
The application was developed iteratively across 70+ incremental commits on `main`. Production verification confirmed:
- Automated backend tests: **6 test files, 9/9 tests passing** (`Vitest + Supertest`).
- Automated frontend tests: **1 test file, 6/6 tests passing** (`React Testing Library`).
- Live deployment verification at `https://nikhil-interntrack.onrender.com`: `/api/health` (`200 OK`), registration (`201`), private GridFS resume access control (`401`/`403` unauthorized, `200` owner/admin), duplicate application block (`409`), admin review & interview scheduling, `375px` mobile zero-overflow check, `0` console errors, and post-restart GridFS PDF persistence (`%PDF-`).

---

## 12. Deployment
Deployed on **Render Free** (`nikhil-interntrack`, Singapore) connected to **MongoDB Atlas M0 Free** (`InternTrackCluster`, AWS `ap-southeast-1`) using least-privilege credentials (`interntrack_app`) and Render outbound IP allowlisting (`74.220.52.0/24`, `74.220.60.0/24`). See `docs/DEPLOYMENT.md`.

---

## 13. Results & Conclusion
InternTrack delivers a complete, responsive, security-hardened MERN internship and placement portal operating entirely on free-tier infrastructure. All core student and administrative workflows—from resume management to analytics and conflict-free interview scheduling—operate reliably in production with persistent database storage.

---

## 14. Future Enhancements
- Automated email alerts via SMTP for upcoming deadlines and interview reminders.
- Downloadable `.ics` calendar invites for scheduled interviews.
- Multi-round technical assessment scorecards and alumni referral tracking.

---

## 15. References
1. MongoDB & GridFS Official Documentation — https://www.mongodb.com/docs/
2. Express.js Guide & Middleware Reference — https://expressjs.com/
3. React 19 & React Router Documentation — https://react.dev/
4. Tailwind CSS v4 & Vite Documentation — https://tailwindcss.com/ / https://vite.dev/
5. Render Web Services & Node Deployment Docs — https://render.com/docs
