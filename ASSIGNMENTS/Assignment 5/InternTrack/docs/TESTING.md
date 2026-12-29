# InternTrack – Testing Report

## 1. Automated Backend Integration & Unit Tests (`Vitest + Supertest`)

Executed via `npm --workspace=server run test` against isolated MongoDB test database `interntrack_test`:

| Test Suite | Tests | Verified Behaviors | Result |
|---|---:|---|---|
| `tests/auth.test.js` | 2 | Student registration, role-injection prevention (`role: "admin"` forced to `"student"`), duplicate email/roll `409`, `/me` persistence, logout clearing cookie, CSRF token enforcement (`403`), admin login & dashboard access | **Passed** |
| `tests/opportunities.test.js` | 1 | Admin company/opportunity creation, editing, deletion, keyword search, work-mode & stipend filtering | **Passed** |
| `tests/resumes.test.js` | 1 | Rejecting spoofed non-PDF files (`400`), rejecting > 2 MB uploads (`413`), storing valid `%PDF-` resumes in GridFS (`201`), owner streaming (`200`), blocking other students (`403`) & anonymous users (`401`) | **Passed** |
| `tests/applications_interviews.test.js` | 1 | CGPA eligibility rejection (`400`), expired deadline rejection (`400`), valid apply (`201`), duplicate apply block (`409`), admin shortlisting, interview scheduling (`201`), overlapping slot conflict detection (`409`), notification read updates, withdrawal (`200`), analytics aggregation, and CSV export | **Passed** |
| `tests/notifications_profile.test.js` | 2 | Notification `dedupeKey` deduplication and dynamic `calculateProfileCompletion` scoring | **Passed** |
| `tests/recommendations.test.js` | 2 | Weighted recommendation percentage (`40/20/15/10/10/5`), matching/missing skills, and ineligible filtering | **Passed** |

**Backend Summary:** **6 test files passed (9 / 9 tests)**

---

## 2. Automated Frontend Component Tests (`Vitest + React Testing Library`)

Executed via `npm --workspace=client run test`:

| Test Suite | Tests | Verified Behaviors | Result |
|---|---:|---|---|
| `src/test/components.test.jsx` | 6 | `OpportunityCard` rendering & INR stipend format, `ApplicationTimeline` multi-stage progression & history, `MatchScoreCard` breakdown & disclaimer, `LoginPage` & `RegisterPage` forms, `ProtectedRoute` redirect on unauthenticated state, and `NotFoundPage` 404 UI | **Passed** |

**Frontend Summary:** **1 test file passed (6 / 6 tests)**

---

## 3. Production Build & Responsive Headless Browser Verification

Executed against `npm start` serving the built Vite SPA (`client/dist`) and Express API on `http://localhost:5002`:

- **Production Build (`npm run build`):** Built cleanly with Rollup manual chunks (`vendor`, `motion`, `charts`, `index`) and zero build errors.
- **Health & Error Endpoints:** `GET /api/health` returned `200 OK` (`database: "connected"`); unknown API routes returned JSON `404`.
- **Responsive Viewport Audit (Homepage):**
  - `375px` Mobile: `hScroll: false` (`scrollWidth: 375px`)
  - `768px` Tablet: `hScroll: false`
  - `1024px` Laptop: `hScroll: false`
  - `1440px` Desktop: `hScroll: false`
  - `1920px` Widescreen: `hScroll: false`
- **SPA Navigation & Role Journeys:** Verified direct loads on `/internships`, `/placement-drives`, `/companies`, `/resources`, `/about`, `/faq`, `/contact`, student login -> dashboard -> applications -> resumes -> interviews -> profile -> saved -> dark mode toggle, and admin login -> dashboard -> analytics -> applications.
- **Browser Console / Runtime Exceptions:** `0` console errors, `0` uncaught page errors.
