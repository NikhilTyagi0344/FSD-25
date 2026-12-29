# InternTrack – 50 Viva Questions and Simple Answers

1. **What is InternTrack?**  
   InternTrack is a full-stack MERN web portal where college students discover internships and placement drives, upload PDF resumes, apply based on eligibility, and track interviews, while placement administrators manage listings, applicants, and analytics.

2. **Why did you choose the MERN stack?**  
   MERN (MongoDB, Express.js, React.js, Node.js) uses JavaScript across the entire stack, enables rapid JSON API development, supports schema validation with Mongoose, and produces a fast single-page UI with React and Vite.

3. **What is the role of Express.js in InternTrack?**  
   Express handles HTTP routing, middleware execution (Helmet, CORS, rate limiting, CSRF, authentication, Multer uploads), API controllers, centralized error handling, and serving the production React build.

4. **How is React configured in this project?**  
   React 19 is bundled with Vite, styled using Tailwind CSS v4, uses React Router for 34 client-side routes, Axios for API requests, React Hook Form for validation, Recharts for analytics, and Zustand for client auth/theme state.

5. **Why use npm workspaces in `InternTrack/package.json`?**  
   Workspaces allow managing both `client/` and `server/` dependencies with a single `npm install` and root `package-lock.json`, simplifying local development and Render builds.

6. **How does authentication work in InternTrack?**  
   Passwords are hashed with `bcrypt` (10 salt rounds). Upon login, the server signs a JWT containing the user ID and role and stores it in an `httpOnly`, `sameSite: 'lax'` cookie (`secure: true` in production).

7. **Why store JWT in an `httpOnly` cookie instead of `localStorage`?**  
   JavaScript running in the browser cannot read `httpOnly` cookies, which protects session tokens against Cross-Site Scripting (XSS) token theft.

8. **How do you prevent Cross-Site Request Forgery (CSRF)?**  
   InternTrack uses a double-submit CSRF pattern (`interntrack_csrf` cookie matched against the `x-csrf-token` request header using timing-safe comparison) alongside `SameSite=Lax` cookies.

9. **Can someone register themselves as an administrator from `/register`?**  
   No. Public registration (`POST /api/auth/register`) strictly hardcodes `role: 'student'` and ignores any `role` property sent in the request body.

10. **How are passwords validated and stored?**  
    Passwords require at least 8 characters, are rated visually by a client-side strength meter, and are salted and hashed with `bcrypt` before saving. The `passwordHash` field has `select: false` in Mongoose.

11. **What is MongoDB GridFS and why did you use it for resumes?**  
    GridFS splits files into chunks stored inside MongoDB collections (`resumes.files` and `resumes.chunks`). We used it because Render Free tier has an ephemeral local filesystem, whereas MongoDB Atlas + GridFS persists resumes across restarts and deploys.

12. **How do you validate that an uploaded resume is actually a PDF?**  
    Multer enforces a 2 MB size cap and MIME/extension check, and `assertValidPdfBuffer` verifies the uploaded bytes begin with the `%PDF-` magic header.

13. **How are student resumes protected from unauthorized access?**  
    Resumes are never served from a public static folder. `GET /api/resumes/:fileId` verifies the user is authenticated and is either the student owner or an administrator reviewing an application referencing that `fileId`.

14. **How do you prevent duplicate student registrations?**  
    Both `email` (lowercased) and `rollNumber` (uppercased) have Mongoose unique indexes and explicit pre-insertion checks returning `409 Conflict`.

15. **How do you prevent duplicate internship applications?**  
    `Application` defines a compound unique index `{ student: 1, opportunity: 1 }` and checks for an existing application before creating a new record.

16. **How does backend eligibility validation work?**  
    Before creating an application, `evaluateEligibility` checks student `cgpa >= opportunity.minCgpa`, `branch` membership in `eligibleBranches`, `graduationYear` membership, open listing status, and whether `deadline >= now`.

17. **What happens when a student withdraws an application?**  
    Pending applications (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`) transition to `Withdrawn`, a status history entry is appended, any linked active interviews are cancelled, and a notification is created.

18. **Can a student withdraw an application after being `Selected` or `Rejected`?**  
    No. The backend enforces allowed transitions and rejects withdrawals on finalized statuses with `400 Bad Request`.

19. **How does the smart internship recommendation algorithm work?**  
    It filters out ineligible or expired roles and computes an explainable alignment score across Technical Skills (40%), Preferred Role (20%), Academic Eligibility (15%), Location (10%), Work Mode (10%), and Freshness (5%).

20. **Does the recommendation score require paid AI APIs or predict hiring?**  
    No. It uses deterministic server-side scoring with zero external paid APIs and clearly displays a disclaimer that it measures profile alignment rather than hiring probability.

21. **How is the profile completion percentage calculated?**  
    `calculateProfileCompletion` inspects 12 real profile fields (academic info, CGPA, skills, preferences, portfolio links, and uploaded resumes) and returns both percentage and missing field labels.

22. **How do you prevent interview scheduling conflicts?**  
    Before creating or rescheduling an interview, `ensureNoSchedulingConflict` checks all active (`Scheduled`/`Rescheduled`) interviews for that student to detect time overlaps and returns `409 Conflict` if any overlap exists.

23. **How are interview timezones handled?**  
    Timestamps are stored as UTC `Date` objects in MongoDB and consistently formatted in Indian Standard Time (`Asia/Kolkata`) in notifications and UI views.

24. **How does the notification system avoid duplicate alerts?**  
    The `Notification` schema uses a unique partial index on `{ recipient: 1, dedupeKey: 1 }`, and `createNotification` safely ignores duplicate-key collisions (`11000`).

25. **How does search and filtering work efficiently in MongoDB?**  
    `Opportunity` defines compound indexes on `(opportunityType, status, deadline)`, `(category, workMode, location)`, `(stipendMonthly, createdAt)`, plus a text index across titles, companies, descriptions, and skills.

26. **What is debounced search and why use it?**  
    Debouncing waits ~280 ms after the user stops typing before firing `/api/opportunities`, avoiding excessive API calls and UI flicker on every keystroke.

27. **How does the Placement Analytics page compute statistics?**  
    `GET /api/admin/analytics` uses MongoDB aggregation pipelines (`$match`, `$group`, `$lookup`, `$unwind`, `$sort`) to compute monthly trends, branch distributions, top requested skills, and selection rates.

28. **How does CSV export protect against spreadsheet formula injection?**  
    `sanitizeCsvCell` prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote before RFC-4180 quoting so Excel/Sheets cannot execute injected formulas.

29. **What security middleware does Express use?**  
    `helmet` for HTTP security headers and CSP, restricted `cors` with credentials, `cookie-parser`, `express-rate-limit` on `/api` and `/api/auth`, `express-validator` for input validation, and centralized error handling.

30. **Why is `app.set('trust proxy', 1)` needed on Render?**  
    Render terminates TLS at a reverse proxy. Setting `trust proxy` allows Express to read `X-Forwarded-Proto` accurately so `secure` cookies and rate limiters work properly.

31. **How are React frontend routes handled on page refresh in production?**  
    Express serves static files from `client/dist` and maps non-`/api` GET requests to `client/dist/index.html` (SPA fallback), while unknown `/api/*` paths still return JSON `404`.

32. **What does `/api/health` return?**  
    It returns JSON with `status` (`healthy`/`degraded`), `service`, MongoDB `database` state (`connected`/`disconnected`), `version`, `environment`, and `timestamp`.

33. **How are API errors handled consistently?**  
    Route handlers wrapped in `asyncHandler` throw `ApiError` instances, which flow to centralized `errorHandler` middleware that maps Mongoose `ValidationError`, `CastError`, `11000` duplicates, `MulterError`, and JWT errors into structured JSON responses.

34. **What is Zustand and why use it alongside Axios?**  
    Zustand provides a lightweight global store (`useAuthStore` and `useThemeStore`) without boilerplate Context wrappers, keeping authenticated user state and dark mode synced cleanly across routes.

35. **How does Light and Dark Mode persist across sessions?**  
    `useThemeStore` stores the preference in `localStorage` and toggles the `.dark` class on `document.documentElement`, activating Tailwind CSS v4 dark variants.

36. **What happens if a user's session expires mid-navigation?**  
    The Axios response interceptor detects `401 Unauthorized`, dispatches `interntrack:unauthorized`, clears Zustand user state, and `ProtectedRoute` redirects the user cleanly to login.

37. **How is the database seeded safely without wiping live user data?**  
    `server/seeds/seed.js` upserts companies and checks for existing records by natural keys before inserting, avoiding destructive `dropDatabase()` calls.

38. **Why does `vite.config.js` configure a `/api` proxy?**  
    In development, Vite runs on port `5175` while Express runs on `5002`. Proxying `/api` lets the React client use relative `/api/...` paths identically in both development and single-origin production.

39. **How did you optimize the Vite production bundle?**  
    Configured `manualChunks` in `vite.config.js` to split React/Router/Axios (`vendor`), `framer-motion` (`motion`), and `recharts` (`charts`) into separate cacheable chunks.

40. **How did you test the backend without modifying development data?**  
    Configured `server/vitest.config.js` to set `NODE_ENV=test` and point `MONGO_URI` to a dedicated `interntrack_test` database cleaned before each test.

41. **What does Supertest test that unit tests cannot?**  
    Supertest executes full HTTP requests through Express middleware (cookies, CSRF headers, Multer multipart uploads, status codes, and MongoDB queries) end-to-end.

42. **How did you test the React UI?**  
    Used Vitest + React Testing Library (`jsdom`) for component assertions and headless Chrome DevTools Protocol scripts across 5 screen widths (`375px` to `1920px`) plus live browser checks.

43. **Why is MongoDB Atlas restricted to Render's outbound IPs instead of `0.0.0.0/0`?**  
    Restricting Atlas Network Access to Render's specific outbound IP ranges reduces attack surface and follows least-privilege cloud database security practices.

44. **What is the difference between an Internship and a Placement Drive in InternTrack?**  
    Both share the `Opportunity` model (`opportunityType: 'Internship' | 'Placement'`); internships track `durationMonths` and monthly INR `stipendMonthly`, whereas placement drives track full-time annual `salaryPackageLpa`.

45. **How does the `ApplicationTimeline` component display progress?**  
    It maps ordered stages (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`), highlights terminal `Rejected`/`Withdrawn` states, and renders the chronological `statusHistory` audit trail.

46. **How are search suggestions implemented?**  
    Typing 2+ characters triggers a debounced call to `GET /api/opportunities/suggestions?q=...` returning up to 8 matching titles, companies, skills, or locations.

47. **What happens if a company is archived by an admin?**  
    `DELETE /api/companies/:id` soft-archives the company (`isActive: false`) and closes its open opportunities so historical application records remain intact.

48. **What happens when an admin publishes a new opportunity?**  
    Eligible active students (matching minimum CGPA) automatically receive a deduplicated `new_opportunity` notification in their portal inbox.

49. **What are the free-tier cloud resources used in deployment?**  
    Render Free Web Service (Node.js single-origin host with automatic HTTPS) and MongoDB Atlas M0 Free Cluster (with GridFS document/file storage).

50. **What future enhancements could extend InternTrack?**  
    Automated email/SMTP reminders before deadlines, calendar `.ics` downloads for scheduled interviews, multi-round technical test score tracking, and alumni mentorship referrals.
