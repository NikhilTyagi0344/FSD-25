# FSD-25 | Full Stack Development with MERN

<div align="center">

### Featured Final Project: **InternTrack – Student Internship and Placement Management Portal**

[![Live Website](https://img.shields.io/badge/Live%20Website-nikhil--interntrack.onrender.com-2563EB?style=for-the-badge&logo=render&logoColor=white)](https://nikhil-interntrack.onrender.com)
[![API Health](https://img.shields.io/badge/Backend%20Health-Connected%20%26%20Healthy-16A34A?style=for-the-badge)](https://nikhil-interntrack.onrender.com/api/health)
[![GitHub Repo](https://img.shields.io/badge/GitHub-NikhilTyagi0344%2FFSD--25-0F172A?style=for-the-badge&logo=github)](https://github.com/NikhilTyagi0344/FSD-25)

![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2B%20GridFS-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-19%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-API-E10098?style=flat-square&logo=graphql&logoColor=white)

</div>

---

## Introduction
This repository (`FSD-25`) contains all five Full Stack Development assignments implemented from scratch by **Nikhil Tyagi**, progressing from fundamental Express + MongoDB form persistence and REST/GraphQL APIs to a complete, publicly deployed production MERN stack application (**InternTrack**). Every assignment is independently executable inside its dedicated folder.

- **Verified Live Website (Assignment 5):** https://nikhil-interntrack.onrender.com
- **Verified Backend Health Endpoint:** https://nikhil-interntrack.onrender.com/api/health
- **GitHub Source Repository:** https://github.com/NikhilTyagi0344/FSD-25

---

## Assignments Index

| # | Assignment | Folder | Core Stack | Local Port(s) |
|---|---|---|---|---|
| 1 | **Assignment 1 - Student Registration Form** | [`ASSIGNMENTS/Assignment 1/studentapp`](ASSIGNMENTS/Assignment%201/studentapp) | HTML, CSS, JS, Express, Mongoose, MongoDB | `5000` |
| 2 | **Assignment 2 - RESTful API with CRUD** | [`ASSIGNMENTS/Assignment 2/Student-REST-API`](ASSIGNMENTS/Assignment%202/Student-REST-API) | Express, Mongoose, MongoDB, HTML/CSS/JS, Postman | `5000` (`PORT` env) |
| 3 | **Assignment 3 - GraphQL API** | [`ASSIGNMENTS/Assignment 3/GraphQL-API`](ASSIGNMENTS/Assignment%203/GraphQL-API) | Node.js, Express, `express-graphql`, `graphql`, GraphiQL | `4000` |
| 4 | **Assignment 4 - FSD Notes Portal** | [`ASSIGNMENTS/Assignment 4/Notes-Portal`](ASSIGNMENTS/Assignment%204/Notes-Portal) | React, Vite, Express, Lucide React, Original PDFs | `5173` / `5000` |
| 5 | **Assignment 5 - InternTrack MERN Project** | [`ASSIGNMENTS/Assignment 5/InternTrack`](ASSIGNMENTS/Assignment%205/InternTrack) | MERN + Tailwind CSS, Zustand, Recharts, JWT, GridFS, Vitest | `5175` / `5002` (Live on Render) |

---

## Assignment Descriptions & Execution Commands

### 1. Assignment 1 – Student Registration Form
A blue-and-white centered web registration card (`POST /add-student`) that validates student name, email, and roll number, prevents duplicate registrations, and stores records persistently in `mongodb://127.0.0.1:27017/StudentDB`.
```bash
cd "ASSIGNMENTS/Assignment 1/studentapp"
npm install
node server.js
```

### 2. Assignment 2 – RESTful API with CRUD Operations
Implements `POST /students`, `GET /students`, `GET /students/:id`, `PUT /students/:id`, and `DELETE /students/:id` backed by MongoDB, centralized error handling, invalid ObjectId detection, a Postman collection, and an emerald-and-white management dashboard.
```bash
cd "ASSIGNMENTS/Assignment 2/Student-REST-API"
npm install
node server.js
```

### 3. Assignment 3 – GraphQL API using Express
Exposes a typed `Student` GraphQL schema (`id`, `name`, `course`) with `students` and `student(id)` queries, `addStudent`, `updateStudent`, and `deleteStudent` mutations, sample data, GraphiQL explorer at `http://localhost:4000/graphql`, and verified screenshots.
```bash
cd "ASSIGNMENTS/Assignment 3/GraphQL-API"
npm install
node server.js
```

### 4. Assignment 4 – FSD Notes Portal
A purple-and-white React + Vite + Express study notes portal serving 6 original educational PDFs (`FSD-Node.pdf`, `React-Notes.pdf`, `JavaScript-Notes.pdf`, `MongoDB-Notes.pdf`, `Express-Notes.pdf`, `GraphQL-Notes.pdf`) with search, category filters, file sizes, dark mode, in-browser PDF preview, and path-traversal-protected downloads (`GET /files`, `GET /files/:file`).
```bash
cd "ASSIGNMENTS/Assignment 4/Notes-Portal"
npm install
npm run dev
```

### 5. Assignment 5 – InternTrack (Final MERN Stack Project)
**InternTrack – Student Internship and Placement Management Portal** (*Discover Opportunities. Build Your Future.*), developed completely from scratch with 34 functional routes, protected student and placement administrator dashboards, GridFS PDF resume management, automated eligibility validation, conflict-free IST interview scheduling, deduplicated notifications, 6-factor recommendation scoring, Recharts placement analytics, CSV export, and Vitest + Supertest + React Testing Library test suites.
```bash
cd "ASSIGNMENTS/Assignment 5/InternTrack"
npm install
cp .env.example .env
npm run seed
npm run dev
```

---

## Repository Folder Structure

```text
FSD-25/
├── ASSIGNMENTS/
│   ├── Assignment 1/
│   │   └── studentapp/
│   ├── Assignment 2/
│   │   └── Student-REST-API/
│   ├── Assignment 3/
│   │   └── GraphQL-API/
│   ├── Assignment 4/
│   │   └── Notes-Portal/
│   └── Assignment 5/
│       └── InternTrack/
│           ├── client/
│           ├── server/
│           ├── docs/
│           ├── package.json
│           ├── package-lock.json
│           ├── .env.example
│           └── README.md
├── .gitignore
└── README.md
```

---

## InternTrack Deployment Architecture

```text
Browser (HTTPS) ──▶ Render Free Web Service (nikhil-interntrack, Singapore)
                        ├── Serves React + Vite Production SPA (client/dist)
                        ├── Serves REST API (/api/*) + Health Check (/api/health)
                        └── Connects via Render Outbound CIDRs Only
                                └──▶ MongoDB Atlas M0 Free (InternTrackCluster, ap-southeast-1)
                                        ├── Database: interntrack_production (9 Collections)
                                        └── GridFS Bucket: resumes (Persistent <= 2MB PDFs)
```

- **Verified Live URL:** https://nikhil-interntrack.onrender.com
- **Backend Health Check:** https://nikhil-interntrack.onrender.com/api/health

---

## Live InternTrack Screenshots

| Public Homepage | Student Dashboard | Placement Analytics |
|---|---|---|
| ![InternTrack Homepage](ASSIGNMENTS/Assignment%205/InternTrack/docs/screenshots/01-live-homepage.png) | ![Student Dashboard](ASSIGNMENTS/Assignment%205/InternTrack/docs/screenshots/05-live-student-dashboard.png) | ![Admin Analytics](ASSIGNMENTS/Assignment%205/InternTrack/docs/screenshots/10-live-admin-analytics.png) |

For full academic documentation, diagrams, viva questions, and test reports, see [`ASSIGNMENTS/Assignment 5/InternTrack/docs/`](ASSIGNMENTS/Assignment%205/InternTrack/docs).
