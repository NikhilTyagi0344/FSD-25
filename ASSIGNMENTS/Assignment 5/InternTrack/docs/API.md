# InternTrack – REST API Documentation

Base URL (Development): `http://localhost:5002/api`  
Base URL (Production): `https://<your-render-domain>/api` (same-origin HTTPS)

All mutating endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) enforce double-submit CSRF validation (`interntrack_csrf` cookie + `x-csrf-token` header) when `CSRF_ENABLED=true`. Authenticated endpoints require the `interntrack_token` HTTP-only JWT cookie.

---

## 1. Health Endpoint

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns service health, MongoDB connectivity, version, and timestamp (`200` healthy / `503` degraded). |

---

## 2. Authentication (`/api/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/auth/csrf-token` | Public | Issues/returns CSRF token cookie and JSON `{ csrfToken }`. |
| `POST` | `/api/auth/register` | Public | Registers a new **student** account (public admin role creation is blocked). Prevents duplicate email/roll number. |
| `POST` | `/api/auth/login` | Public | Authenticates a student account and sets HTTP-only JWT cookie. |
| `POST` | `/api/auth/admin/login` | Public | Authenticates an administrator account (`role === 'admin'`). |
| `POST` | `/api/auth/logout` | Public | Clears authentication cookie. |
| `GET` | `/api/auth/me` | Authenticated | Returns current user's safe profile and computed `profileCompletion`. |
| `PUT` | `/api/auth/change-password` | Authenticated | Verifies current password and updates bcrypt hash. |

---

## 3. Student Profile & Recommendations (`/api/students`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/students/dashboard` | Student | Returns 6 KPI metrics, status chart series, recent apps, upcoming interviews, deadlines, and ranked recommendations. |
| `GET` | `/api/students/recommendations` | Student | Returns eligible open roles ranked by transparent 6-factor scoring (Skills 40%, Role 20%, Academic 15%, Location 10%, Work Mode 10%, Freshness 5%). |
| `GET` | `/api/students/profile` | Student | Returns full student profile. |
| `PUT` | `/api/students/profile` | Student | Updates academic details, skills, preferred roles/locations, work mode, and portfolio links. |

---

## 4. Companies (`/api/companies`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/companies` | Public / Optional | Lists active organizations with open role counts (`?q=`, `?industry=`). |
| `GET` | `/api/companies/:id` | Public | Retrieves company profile (by ObjectId or slug) and its active listings. |
| `POST` | `/api/companies` | Admin | Creates a new company profile. |
| `PUT` | `/api/companies/:id` | Admin | Updates company details and syncs cached `companyName` on opportunities. |
| `DELETE` | `/api/companies/:id` | Admin | Archives company (`isActive: false`) and closes its open opportunities. |

---

## 5. Internships & Placement Drives (`/api/opportunities`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/opportunities/stats` | Public | Returns live MongoDB counts of open internships, placement drives, organizations, students, and category breakdown. |
| `GET` | `/api/opportunities/suggestions` | Public | Autocomplete search suggestions matching title, company, skills, or location (`?q=`). |
| `GET` | `/api/opportunities` | Public / Optional | Paginated search & filter (`q`, `type`, `category`, `location`, `workMode`, `employmentType`, `company`, `skill`, `minStipend`, `maxDuration`, `branch`, `minCgpa`, `eligibleOnly`, `sort=recent|deadline|stipend`, `page`, `limit`). |
| `GET` | `/api/opportunities/:id` | Public / Optional | Returns opportunity details plus student eligibility evaluation and match score when signed in. |
| `POST` | `/api/opportunities` | Admin | Publishes a new internship or placement drive and notifies eligible students. |
| `PUT` | `/api/opportunities/:id` | Admin | Updates opportunity details. |
| `DELETE` | `/api/opportunities/:id` | Admin | Permanently deletes opportunity listing. |

---

## 6. Protected Resume Management (`/api/resumes`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/resumes` | Student | Lists uploaded PDF resume versions for the current student. |
| `POST` | `/api/resumes` | Student | Uploads a PDF (`<= 2 MB`, `%PDF-` signature validated) into MongoDB GridFS (`resumes` bucket). |
| `PATCH` | `/api/resumes/:fileId/default` | Student | Marks a resume version as default. |
| `PUT` | `/api/resumes/:fileId` | Student | Replaces an existing resume file cleanly in GridFS. |
| `DELETE` | `/api/resumes/:fileId` | Student | Deletes resume version from profile and GridFS. |
| `GET` | `/api/resumes/:fileId` | Owner Student / Reviewing Admin | Streams PDF inline or as attachment (`?download=true`) with `Cache-Control: private, no-store`. |

---

## 7. Applications, Bookmarks, Interviews, Notifications & Feedback

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/applications` | Student | Submits application after backend eligibility, deadline, open-status, and duplicate verification. |
| `GET` | `/api/applications/my` | Student | Lists current student's applications (`?status=`). |
| `GET` | `/api/applications/:id` | Owner Student / Admin | Returns full application timeline, resume metadata, and linked interviews. |
| `PATCH` | `/api/applications/:id/withdraw` | Student | Withdraws a pending application (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`) and cancels open interviews. |
| `GET` | `/api/saved` | Student | Lists bookmarked opportunities. |
| `POST` | `/api/saved/:opportunityId` | Student | Bookmarks an opportunity. |
| `DELETE` | `/api/saved/:opportunityId` | Student | Removes bookmark. |
| `GET` | `/api/interviews/my` | Student | Lists student's scheduled and historical interviews. |
| `GET` | `/api/interviews` | Admin | Lists all scheduled interviews. |
| `POST` | `/api/interviews` | Admin | Schedules an interview slot (enforces student overlap conflict check) and notifies student. |
| `PATCH` | `/api/interviews/:id` | Admin | Reschedules, updates, or cancels an interview slot. |
| `GET` | `/api/notifications` | Authenticated | Lists notifications and unread count. |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Marks single notification read. |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Marks all unread notifications read. |
| `POST` | `/api/feedback` | Public / Optional | Submits contact inquiry or feedback. |
| `GET` | `/api/feedback/my` | Authenticated | Lists current user's submitted feedback. |
| `GET` | `/api/feedback` | Admin | Lists all submitted feedback. |
| `PATCH` | `/api/feedback/:id` | Admin | Updates feedback status and adds reply. |

---

## 8. Placement Admin Dashboard & Analytics (`/api/admin`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Admin | Returns 8 KPI counts, recent applications, and recent activity logs. |
| `GET` | `/api/admin/students` | Admin | Searches and filters student directory (`?q=`, `?branch=`, `?graduationYear=`). |
| `PATCH` | `/api/admin/students/:id/status` | Admin | Toggles student account active status. |
| `GET` | `/api/admin/applications` | Admin | Filters applications across students, opportunities, and status. |
| `PATCH` | `/api/admin/applications/:id/status` | Admin | Updates decision (`Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`), appends timeline, and notifies student. |
| `GET` | `/api/admin/analytics` | Admin | MongoDB aggregation metrics (monthly, branch, status, category, company, top skills, selection rate). |
| `GET` | `/api/admin/export/applications.csv` | Admin | Exports authorized applications report as CSV with spreadsheet formula sanitization. |
| `POST` | `/api/admin/notifications/broadcast` | Admin | Broadcasts an announcement notification to active students. |
| `GET` | `/api/admin/activity-logs` | Admin | Lists latest 50 audit trail logs. |
