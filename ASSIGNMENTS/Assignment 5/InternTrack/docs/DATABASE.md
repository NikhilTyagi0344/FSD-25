# InternTrack – Database Architecture & Schema Reference

InternTrack uses **MongoDB** with **Mongoose ODM** for structured relational collections and **MongoDB GridFS (`resumes` bucket)** for binary PDF resume storage.

- **Local Development Database:** `mongodb://127.0.0.1:27017/interntrack`
- **Automated Test Database:** `mongodb://127.0.0.1:27017/interntrack_test`
- **Production Database:** `interntrack_production` (MongoDB Atlas M0 Free Cluster)

---

## Collections Overview

| Collection | Model | Key Purpose | Unique / Primary Indexes |
|---|---|---|---|
| `users` | `User` | Students and Placement Admin accounts, skills, preferences, resume references | `email` (unique), `rollNumber` (unique sparse), `{ role, branch, graduationYear }` |
| `companies` | `Company` | Organization directory metadata and branding attributes | `name` (unique), `slug` (unique), text index on name/industry/location |
| `opportunities` | `Opportunity` | Internships (`opportunityType: 'Internship'`) and Placement Drives (`'Placement'`) | `{ opportunityType, status, deadline }`, `{ category, workMode, location }`, text search index |
| `applications` | `Application` | Student job applications with embedded `statusHistory` timeline & `eligibilitySnapshot` | `{ student, opportunity }` (compound unique prevents duplicate applies), `{ status, createdAt }` |
| `interviews` | `Interview` | Scheduled interview slots, modes, links/venues, and status | `{ student, scheduledAt }`, `{ scheduledAt, status }` |
| `savedopportunities` | `SavedOpportunity` | Student opportunity bookmarks | `{ student, opportunity }` (compound unique) |
| `notifications` | `Notification` | Deduplicated inbox alerts for students | `{ recipient, dedupeKey }` (unique partial index), `{ recipient, isRead, createdAt }` |
| `feedbacks` | `Feedback` | Contact inquiries, bug reports, and admin responses | `_id`, `createdAt` |
| `activitylogs` | `ActivityLog` | Audit log for registrations, listings, decisions, and CSV exports | `{ createdAt: -1 }` |
| `resumes.files` & `resumes.chunks` | GridFS Bucket | Persistent PDF binary storage (`<= 2 MB`, `%PDF-` validated) | GridFS default `files_id` & `n` chunk index |

---

## Key Data Integrity Rules

1. **Duplicate Application Prevention:** Compound unique index `{ student: 1, opportunity: 1 }` combined with pre-insert checks guarantees a student cannot submit multiple applications for the same role.
2. **Duplicate User Prevention:** Unique index on lowercase `email` and sparse unique index on uppercase `rollNumber`.
3. **Notification Deduplication:** Partial unique index `{ recipient: 1, dedupeKey: 1 }` ensures repeated logical events never flood the student's inbox.
4. **Access-Controlled File Storage:** Resumes reside inside MongoDB GridFS rather than the ephemeral Render disk or public static folders, and streaming enforces ownership/admin review checks.
