<div align="center">

<img src="client/public/favicon.svg" alt="InternTrack Logo" width="72" height="72" />

# InternTrack – Student Internship and Placement Management Portal

**Discover Opportunities. Build Your Future.**

[![Live Website](https://img.shields.io/badge/Live%20Website-Open%20InternTrack-2563EB?style=for-the-badge&logo=render&logoColor=white)](https://nikhil-interntrack.onrender.com)
[![Health Check](https://img.shields.io/badge/API%20Health-Healthy-16A34A?style=for-the-badge)](https://nikhil-interntrack.onrender.com/api/health)
[![GitHub](https://img.shields.io/badge/GitHub-FSD--25-0F172A?style=for-the-badge&logo=github)](https://github.com/NikhilTyagi0344/FSD-25/tree/main/ASSIGNMENTS/Assignment%205/InternTrack)

</div>

---

## Live Deployment & Verification
- **Live Hosted Website:** https://nikhil-interntrack.onrender.com
- **Backend Health Endpoint:** https://nikhil-interntrack.onrender.com/api/health
- **Hosting Platform:** Render Free Web Service (`nikhil-interntrack`, Singapore)
- **Cloud Database:** MongoDB Atlas M0 Free (`InternTrackCluster`, AWS `ap-southeast-1`, Database: `interntrack_production`)
- **Resume Storage:** MongoDB GridFS (`resumes` bucket, max `2 MB`, `%PDF-` signature validated)

---

## Project Overview
InternTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Student Internship and Placement Management Portal developed completely from scratch for **FSD-25 Assignment 5**. It centralizes student opportunity discovery, eligibility checking, secure resume management, application progress tracking, interview scheduling, and placement analytics into a responsive single-origin application.

### Problem Statement
Manual placement coordination relies on scattered forms, unprotected shared drive resume links, and disconnected email threads—making it hard for students to check eligibility or track interview stages and difficult for placement staff to enforce constraints or inspect real-time metrics.

### Objectives
- Provide distinct, role-protected portals for **Students** and **Placement Administrators** across 34 functional routes.
- Enforce backend academic eligibility (`CGPA`, `branch`, `graduationYear`, `deadline`), prevent duplicate registrations/applications, and detect overlapping interview slots.
- Persist PDF resumes safely inside MongoDB GridFS with strict owner/reviewer authorization.
- Deliver transparent, deterministic 6-factor internship recommendations without paid AI dependencies.

---

## Key Features

### Student Portal
- **Public Landing & Search:** Hero keyword/location/category search, live database statistics, featured roles, categories, placement drives, organizations, preparation resources, and FAQ accordion.
- **Account & Profile Completion:** Registration with password strength meter, duplicate email/roll protection, editable academic profile, skills, preferences, portfolio links, and real-time completion percentage.
- **Advanced Opportunity Explorer:** Debounced search, autocomplete suggestions, 12 categories, work mode, stipend, duration, branch, CGPA, and *Eligible Opportunities Only* toggle.
- **Transparent Match Score:** Evaluates Technical Skills (40%), Preferred Role (20%), Academic Eligibility (15%), Location (10%), Work Mode (10%), and Freshness (5%) with explicit matching/missing skills.
- **GridFS Resume Manager:** Upload multiple PDF versions (`<= 2 MB`), preview inline, download securely, set default, replace, or delete.
- **Application Lifecycle & Interviews:** 5-stage visual progress timeline, cover letter support, pending application withdrawal, IST interview schedule, bookmarks, and deduplicated notifications.

### Administrator Portal
- **Protected Admin Dashboard:** 8 real-time KPI cards, recent applications, student feedback resolution, audit activity logs, and broadcast notifications.
- **Company, Internship & Drive Management:** Create, edit, archive companies, and publish/edit/delete opportunities.
- **Applicant Review & Interviews:** Inspect authorized GridFS PDF resumes, update decision stages, schedule conflict-free interviews in IST, and export formula-sanitized CSV reports.
- **Placement Analytics:** Recharts visualizations powered by MongoDB aggregation pipelines (`$match`, `$group`, `$lookup`, `$unwind`).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, React Router v7, Axios, Framer Motion, Lucide React, React Hot Toast, React Hook Form, Recharts, Zustand |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`httpOnly` cookies), bcrypt, Multer 2, MongoDB GridFS, Helmet, Express Validator, Express Rate Limit |
| **Testing** | Vitest, Supertest, React Testing Library, jsdom |
| **Deployment** | Render Free Web Service (Node.js single-origin), MongoDB Atlas M0 Free |

---

## System Architecture & Database Design
- **Single-Origin Deployment:** Express serves both the compiled React production bundle (`client/dist`) and `/api/*` endpoints under the same HTTPS origin.
- **Collections:** `users`, `companies`, `opportunities`, `applications`, `interviews`, `savedopportunities`, `notifications`, `feedbacks`, `activitylogs`, plus GridFS (`resumes.files` & `resumes.chunks`).
- **Architecture & Diagrams:**
  - [System Architecture Diagram](docs/diagrams/system-architecture.svg)
  - [Database ER Diagram](docs/diagrams/database-er.svg)
  - [Data Flow Diagram (Level 1)](docs/diagrams/data-flow.svg)
  - [Use Case Diagram](docs/diagrams/use-case.svg)

---

## Documentation Index
- [REST API Reference](docs/API.md)
- [Database Schema & Indexes](docs/DATABASE.md)
- [Installation Guide](docs/INSTALLATION.md)
- [Testing Report](docs/TESTING.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Academic Project Report (Markdown)](docs/PROJECT_REPORT.md)
- [Academic Project Report (A4 PDF)](docs/InternTrack_Project_Report.pdf)
- [50 Viva Questions & Answers](docs/VIVA.md)
- [User Manual](docs/USER_MANUAL.md)
- [Presentation Outline](docs/PRESENTATION.md)
- [Submission Checklist](docs/SUBMISSION_CHECKLIST.md)

---

## Local Installation & Execution

```bash
cd "ASSIGNMENTS/Assignment 5/InternTrack"
npm install
cp .env.example .env
npm run seed
npm run dev
```

- **Development Frontend:** `http://localhost:5175`
- **Development Backend:** `http://localhost:5002`
- **Run Automated Tests:** `npm test`
- **Production Build & Start:** `npm run build && npm start`

### Safe Demonstration Login Notes
- The idempotent seed script creates **15 fictional demonstration student profiles** (e.g., `aarav.demo@interntrack.edu` / `Student@1234`, also accessible via the **"Use Demo Credentials"** helper button on `/login`), **12 fictional demo companies**, **40 demo internships**, and **15 demo placement drives**.
- Administrator credentials are configured strictly via environment variables (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and are never exposed in source code or public documentation.

---

## Live Application Screenshots

| Homepage (Desktop) | Explore Internships |
|---|---|
| ![InternTrack Live Homepage](docs/screenshots/01-live-homepage.png) | ![Explore Internships](docs/screenshots/03-live-explore-internships.png) |

| Student Dashboard (Light) | Student Dashboard (Dark) |
|---|---|
| ![Student Dashboard Light](docs/screenshots/05-live-student-dashboard.png) | ![Student Dashboard Dark](docs/screenshots/08-live-student-dark-mode.png) |

| GridFS Resume Manager | Placement Admin Dashboard |
|---|---|
| ![GridFS Resume Manager](docs/screenshots/07-live-resume-manager.png) | ![Admin Dashboard](docs/screenshots/09-live-admin-dashboard.png) |

| Placement Analytics | Mobile Responsive (`375px`) |
|---|---|
| ![Placement Analytics](docs/screenshots/10-live-admin-analytics.png) | ![Mobile Responsive Home](docs/screenshots/02-live-mobile-home.png) |

---

## Testing Results Summary
- **Backend Integration & Unit Tests (`Vitest + Supertest`):** 6 test files, **9 / 9 tests passed** (auth, CSRF, role guards, CRUD, GridFS PDF signature & access permissions, eligibility, duplicate apply, withdrawals, interview scheduling conflict detection, analytics, and recommendation scoring).
- **Frontend Component Tests (`Vitest + React Testing Library`):** 1 test file, **6 / 6 tests passed**.
- **Production Browser Verification:** Verified live on `https://nikhil-interntrack.onrender.com` across `375px`–`1920px` viewports with `0` console errors and confirmed GridFS PDF resume persistence across a Render service restart.

---

## Future Enhancements
- Automated email/SMTP deadline and interview notifications.
- Downloadable `.ics` calendar invites for scheduled interviews.
- Multi-round technical coding test logs and alumni referral support.

---

## Contributor
**Nikhil Tyagi** — Design, Full-Stack MERN Implementation, Automated Testing, Documentation, and Cloud Deployment (`FSD-25`).
