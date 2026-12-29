# InternTrack – Project Presentation Slides Outline

## Slide 1: Title & Tagline
- **Project:** InternTrack – Student Internship and Placement Management Portal
- **Tagline:** *Discover Opportunities. Build Your Future.*
- **Stack:** MongoDB Atlas + GridFS · Express.js · React.js (Vite + Tailwind CSS) · Node.js
- **Author:** Nikhil Tyagi (FSD-25 Assignment 5)

## Slide 2: Problem Statement & Existing System Limitations
- Manual spreadsheets and disconnected email threads cause missed deadlines, duplicate applications, insecure resume sharing, and zero real-time visibility into shortlisting or interview schedules.

## Slide 3: Proposed Solution – InternTrack
- Unified portal serving two distinct roles: **Students** and **Placement Administrators**.
- Automated academic eligibility verification (CGPA, branch, batch, deadline).
- Protected GridFS resume versioning (`<= 2 MB`, `%PDF-` validated).
- Explainable 6-factor recommendation scoring without external paid AI dependencies.

## Slide 4: System Architecture & Tech Stack
- **Single-Origin Deployment:** Express serves the compiled React SPA and REST `/api/*` endpoints behind HTTPS.
- **Security Layers:** `bcrypt`, JWT in `httpOnly` cookies, double-submit CSRF tokens, Helmet CSP, CORS restrictions, rate limiting, and backend role guards.

## Slide 5: Database Design (9 Collections + GridFS)
- `Users`, `Companies`, `Opportunities`, `Applications`, `Interviews`, `SavedOpportunities`, `Notifications`, `Feedback`, `ActivityLogs`, plus `resumes.files` / `resumes.chunks` in GridFS.

## Slide 6: Key Student Features (Live Demo Walkthrough)
- Hero Search · Multi-Filter Explorer · Eligibility & Match Breakdown · GridFS Resume Manager · Visual Application Progress Timeline · IST Interview Schedule · Light/Dark Mode.

## Slide 7: Key Admin Features & Analytics
- 8 KPI Overview · Company & Drive CRUD · Protected Resume Inspection · Conflict-Free Interview Scheduling · MongoDB Aggregation Charts (Recharts) · Sanitized CSV Export.

## Slide 8: Testing & Quality Verification
- 6 Backend Vitest + Supertest integration suites (9 tests) + 6 Frontend React Testing Library tests.
- Responsive verified across `375px`, `768px`, `1024px`, `1440px`, and `1920px` with zero console errors.

## Slide 9: Cloud Deployment & Future Scope
- Deployed on **Render Free** + **MongoDB Atlas M0 Free** (zero monthly cost).
- Future scope: Email/calendar `.ics` reminders, multi-round technical test logs, and alumni referral workflows.
