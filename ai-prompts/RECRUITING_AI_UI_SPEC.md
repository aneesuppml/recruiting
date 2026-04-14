# Recruiting AI — Frontend / UI Specification

> **Living document.** Update this spec when you get new UI requirements, design changes, or bug fixes (e.g. API error handling, new pages, components).

---

Build a React Admin UI for the recruiting-ai platform.

**Repo folders (this workspace):**
- Backend: `recruiting-ai-backend`
- Frontend: `recruiting-ai-frontend`

**Docker (optional):** From the **parent folder** that contains **`docker-compose.yml`**, run `docker compose up --build` (see **Docker Compose** below). The UI in the browser stays at **`http://localhost:5173`**; the API is reachable at **`http://localhost:3000`** or via the Vite **`/api`** proxy when using the Compose frontend service. Root **`README.md`** documents the full stack, env vars, **`make start`** / **`make stop`** / **`make up`** / **`make logs`** / **`make restart`**, and **`make console`** (Rails console). **`recruiting-ai-frontend/docker-compose.yml`** includes the root stack with **`name: recruiting-ai`** so Compose from this folder keeps the project name **`recruiting-ai`**.

The backend is a Rails 7 API with the following modules:

- Authentication (JWT) — recruiters
- **Candidate auth & public job board** — job seekers (separate auth, candidate token)
- Company / Multi-tenant Management
- Users / Roles
- Jobs
- Candidates
- Applications
- Interviews
- Feedback / Ratings
- Dashboard & Analytics

The UI should consume these APIs and act as an internal recruiting dashboard similar to a modern ATS platform (Greenhouse, Lever, Ashby, or Kula AI).

---

## Docker Compose (development)

- **Location:** Workspace root **`docker-compose.yml`** next to **`recruiting-ai-backend`** and **`recruiting-ai-frontend`** (Compose project **`recruiting-ai`**).
- **Wrapper compose:** **`recruiting-ai-backend/docker-compose.yml`** and **`recruiting-ai-frontend/docker-compose.yml`** each set **`name: recruiting-ai`** and **`include`** the root file so `docker compose` from an app subfolder does not use the folder name as the project name.
- **Containers:** `recruiting-ai-db`, `recruiting-ai-backend`, `recruiting-ai-frontend`; **network** `recruiting-ai-network`; internal service names **`db`**, **`backend`**, **`frontend`** (Axios in the **browser** must not use `http://backend:3000` — use host **`localhost`** or the Vite proxy).
- **Frontend service env:** `VITE_DOCKER=true`, `VITE_API_URL` default `http://localhost:5173/api`, `VITE_PROXY_TARGET=http://backend:3000`.
- **`vite.config.js`:** Read **`VITE_DOCKER`** and **`VITE_PROXY_TARGET`** via **`import { env } from 'node:process'`** (avoids ESLint `process` undefined when the config is linted with browser globals). When `env.VITE_DOCKER === 'true'`, enable **`server.proxy['/api']`** → backend, with **`rewrite`** to remove the `/api` prefix so Rails routes stay **`/login`**, **`/jobs`**, etc.
- **Root env:** Copy **`.env.example`** to **`.env`**; **`COMPOSE_PROJECT_NAME=recruiting-ai`**; optional **`POSTGRES_PORT` / `BACKEND_PORT` / `FRONTEND_PORT`** if ports clash.
- **Docs / tooling:** Root **`README.md`** (quick start, URLs, env, ports); root **`Makefile`**: **`make start`**, **`stop`**, **`up`**, **`logs`**, **`restart`**, **`console`**.

---

## Frontend Stack

Use the following technologies:

- React (latest)
- Vite
- React Router
- Axios
- React Hooks
- Context API for auth state (with `updateUser` for profile sync)
- Reusable custom hooks
- TailwindCSS + shadcn/ui (or Material UI if preferred)
- **lucide-react** for all icons (no emoji icons; use a consistent icon library)

---

## UI Theme / Design Standard

Use a modern SaaS admin dashboard theme.

**Design style:**

- Clean ATS-style interface
- Light theme by default
- Minimalistic UI
- Card-based dashboards
- Sidebar navigation
- Top navigation bar
- Tables for data views
- Status badges for pipeline stages
- Charts for analytics

**Color theme (current implementation):**

- **Blue** → primary actions, buttons, links, focus rings, active highlights
- **White** → main background and cards
- **Dark grey** → navbar + sidebar shell, headers, default text, borders

**Look & feel:**
- Modern SaaS dashboard layout
- Soft shadows (`shadow-sm` / `shadow-lg`) and clean spacing
- High contrast and readable typography

**Use reusable UI components for:** Cards, Tables, Modals, Forms, Status badges, Charts.

**Icons:** Use **lucide-react** only. Do not use emoji for navigation, dashboard cards, or buttons. Apply consistent icon sizing (e.g. `h-5 w-5` in sidebar, `h-7 w-7` in cards).

---

## React Architecture Requirements

- Use **functional components only** (no class components).
- Use React Hooks: `useState`, `useEffect`, `useContext`, `useNavigate` (React Router).

---

## API Layer

**Create a reusable API layer:** `src/services/api.js`

Configure Axios with:

- **baseURL** from `import.meta.env.VITE_API_URL` with fallback **`http://localhost:3000`**.  
  - **Local dev (no Docker):** set **`VITE_API_URL=http://localhost:3000`** (e.g. in `.env`).  
  - **Docker Compose frontend:** set **`VITE_API_URL=http://localhost:5173/api`** so the browser uses same-origin requests; **Vite** proxies **`/api/*`** to **`http://backend:3000`** (strip `/api` prefix) when **`VITE_DOCKER=true`** — see **Docker Compose** below.
- automatic JWT token injection (e.g. from `localStorage.getItem("token")`)
- request interceptor for `Authorization: Bearer <token>`
- response error handling: on 401, clear token and dispatch auth-change **only when the request was not to /login or /signup** (so failed login/signup does not clear token and 401 from login means “invalid credentials”, not session expired)
- For network/debuggability, surface clearer messages for “API unreachable” cases (e.g. include the configured base URL when Axios has no `response`).

---

## Custom Hooks

Create reusable custom hooks for API logic. Hooks must encapsulate API calls so UI components stay clean.

**Location:** `src/hooks/`

| Hook | Responsibility |
|------|----------------|
| useAuth.js | login, signup, logout, store JWT |
| useCompanies.js | company registration and user management |
| useJobs.js | fetch jobs, create job, update job, delete job |
| useCandidates.js | fetch candidates, create candidate, update candidate |
| useApplications.js | application pipeline management |
| useInterviews.js | interview scheduling and management |
| useFeedback.js | submit interview feedback |
| useDashboard.js | dashboard analytics |
| useProfile.js | fetch profile (GET /profile), update profile (PATCH /profile); sync auth via updateUser after update |
| useCandidateAuth.js | candidate signup (POST candidate/signup), candidate login (POST candidate/login); do not rethrow on error so no unhandled rejection |
| usePublicJobs.js | fetch public jobs (GET public/jobs with filters), fetch job (GET public/jobs/:id) |
| useCandidateApplications.js | fetch my applications (GET candidate/dashboard), fetch one (GET candidate/applications/:id), apply (POST candidate/applications); use **candidateApi** (candidate token) |
| useSuperAdmin.js | Super Admin: manage companies, view users, system analytics |

**Error handling in hooks:**

- For endpoints that may return **403 Forbidden** (e.g. company users): do **not** rethrow after setting error state, so callers (e.g. `useEffect`) don’t get unhandled promise rejections.
- For **login/signup** (recruiter and candidate): do **not** rethrow after setError; return null so the promise settles and the form shows the error without unhandled rejection.
- Set a clear user-facing error message on 403 (e.g. “You don’t have permission to view users for this company. Only Admins and Recruiters can.”) and reset list data (e.g. empty array) as needed.
- For hooks that auto-fetch on mount (e.g. `useDashboard`, `useJobs`, `useCandidates`, `useApplications`, `useInterviews`, `useCompanies`), ensure the `useEffect` call does not create unhandled promise rejections (e.g. `fetchX().catch(() => {})`) while still setting hook error state.

---

## Project Folder Structure

```
src/
  components/
    Navbar.jsx
    Sidebar.jsx
    UserProfileMenu.jsx
    ProtectedRoute.jsx
    DataTable.jsx
    StatusBadge.jsx
    FormModal.jsx
    DashboardCard.jsx
  hooks/
    useAuth.js
    useCompanies.js
    useJobs.js
    useCandidates.js
    useApplications.js
    useInterviews.js
    useFeedback.js
    useDashboard.js
    useProfile.js
    useCandidateAuth.js
    usePublicJobs.js
    useCandidateApplications.js
    useSuperAdmin.js
  pages/
    Login.jsx
    Register.jsx
    Dashboard.jsx
    Companies.jsx
    Users.jsx
    Jobs.jsx
    Candidates.jsx
    Applications.jsx
    Interviews.jsx
    Feedback.jsx
    Reports.jsx
    Settings.jsx
    Profile.jsx
    candidate/
      CandidateLogin.jsx
      CandidateSignup.jsx
      JobBoard.jsx
      JobDetails.jsx
      ApplyJob.jsx
      CandidateDashboard.jsx
      ApplicationStatus.jsx
    super-admin/
      SuperAdminCompanies.jsx
      SuperAdminUsers.jsx
      SuperAdminAnalytics.jsx
  services/
    api.js
    candidateApi.js
  context/
    AuthContext.jsx
    CandidateAuthContext.jsx
  components/
    ... (include CandidateLayout.jsx, CandidateProtectedRoute.jsx)
  App.jsx
  main.jsx
```

---

## Navbar & User Profile Menu

- **Navbar:** Logo/brand (link to dashboard) on the left; **UserProfileMenu** on the right.
- **UserProfileMenu:** Circular avatar with **initials** (from user name, or email if no name). Display **user name** next to avatar (fallback to email, then "User"). On avatar/name click: dropdown with shadow, close on outside click.
- **Dropdown items:** Profile → navigate to /settings/profile; Settings → navigate to /settings; Logout → call logout from auth context, redirect to /login. Dropdown header shows name and email.
- **Icons:** Use lucide-react (no emojis).

### Company switching (multi-company ownership)

- Admin users who own multiple companies see a `CompanySwitcher` dropdown in the Navbar.
- Selecting a company updates auth state (`active_company_id` and `company_status`) and redirects:
  - to `/pending-approval` when the selected company is `pending` or `rejected`
  - otherwise to `/dashboard`
- The frontend sets `X-Company-ID: <active_company_id>` via the Axios interceptor so the backend knows which tenant context to use.

### Super Admin header & profile menu

Super Admin uses a separate layout and header:
- **SuperAdminLayout:** dark-grey header + super-admin sidebar.
- **Right side profile:** show avatar/initials + name/email.
- **Dropdown items:** Profile → `/super-admin/profile`, Logout → call `logout()` from `useAuth()` and redirect to `/login`.
- Close dropdown on outside click (same UX pattern as `UserProfileMenu`).

---

## Authentication UI

**Pages:** Login.jsx, Register.jsx

**APIs:** POST /signup, POST /login

**Register (company onboarding):**
- Register.jsx collects both:
  - **Company Details**: `company_name`, required unique `domain`, optional `company_size`, optional `industry`, full address (`address_line1`, optional `address_line2`, `city`, `state`, `country`, `postal_code`), and contact info (`contact_email`, `contact_phone`)
  - **Admin User Details**: `name`, `email`, `password`, `password_confirmation`
- After `POST /signup`, the backend creates a tenant `Company` in `pending` status and assigns the registering user the **Admin** role.
- **UI layout:** uses the shared modern auth layout with `ProductHeader` on top and a single wide signup form card (no left-side panel) to reduce scrolling (blue/white/dark-grey theme).

**On login:** store JWT token in localStorage, update auth context, then redirect to:
- `/dashboard` when the user’s `company_status` is `active`
- `/pending-approval` when the user’s `company_status` is `pending`

**Recruiter login/signup errors:** useAuth must not rethrow on failure; set error message and return so the form shows “Invalid email or password” (or API message) without unhandled rejection.

---

## Company Verification (Pending Tenants)

New tenant onboarding behavior:
- Users can log in even when their company `status` is `pending`
- While pending, the UI must restrict access to only:
  - **Profile** (`/settings/profile`)
  - **Company verification/status** (`/pending-approval`)
  - Logout
- All other main modules (Jobs, Candidates, Applications, Interviews, Feedback, Reports, Companies, Users, Settings hub) must be hidden/disabled via navigation guards and sidebar gating.

**Pending page:** `/pending-approval`
- Render inside the normal app shell (Navbar + Sidebar)
- Fetch company + admin details from `GET /company/status`
- Display:
  - company name and domain
  - full address + contact info
  - status: show **Pending Approval** when `status=pending`
  - message: status=pending → “Your company is under verification. Access will be granted once approved.”; status=rejected → “Your company is not ready to access the full app.”
- On load, sync `active_company_id` + `company_status` in `AuthContext` based on the selected tenant.
- If `user.roles` is missing/empty in stored session data, re-fetch `/profile` before relying on sidebar permission gating.

**Frontend route guards:**
- `PendingCompanyRoute` (used inside `ProtectedRoute`) redirects pending tenants away from restricted routes to `/pending-approval`
- Sidebar and profile dropdown must only show the allowed items for pending tenants

**API errors while pending:**
- If a pending tenant calls a restricted API, the backend returns `403 Forbidden` with a clear error (e.g. “Company Pending Approval”)

---

## Candidate-facing UI (job seekers)

**Separate from recruiter auth:** Use **CandidateAuthContext** (storage keys `candidateToken`, `candidate`). Use **candidateApi.js** (Axios instance that sends candidate token) for candidate-scoped endpoints. Do not mix recruiter and candidate tokens.

**Pages:** CandidateLogin.jsx, CandidateSignup.jsx, JobBoard.jsx, JobDetails.jsx, ApplyJob.jsx, CandidateDashboard.jsx, ApplicationStatus.jsx.
- `CandidateSignup.jsx` uses the same modern auth look but as a single-column wide signup form card under `ProductHeader` (no left-side panel) to reduce scrolling.

**Routes:** /candidate/jobs (public job board), /candidate/jobs/:id (job details), /candidate/login, /candidate/signup, /candidate/dashboard (protected), /candidate/applications/:id (protected), /candidate/apply/:jobId (protected).

**CandidateLayout:** Simple header with Job board link, My applications, Sign in/Sign up or candidate email + Logout. Use for job board and candidate dashboard pages.

**CandidateProtectedRoute:** Require candidate auth; redirect to /candidate/login if not authenticated.

**Hooks:** useCandidateAuth (signup, login; do not rethrow on error), usePublicJobs (public/jobs), useCandidateApplications (candidate/dashboard, candidate/applications; use candidateApi).

**Job board:** List active jobs with filters (title, location, skills, experience); link to job detail; “Apply” links to /candidate/apply/:jobId (requires candidate login). Apply form: resume_url, cover_note. When a candidate is authenticated, job listing/details come from `GET /candidate/jobs` and `GET /candidate/jobs/:id` (scoped by candidate `company_id` when present); otherwise use the public job board endpoints.

**Candidate dashboard:** List my applications (job title, company, applied date, status, AI score); link to application status. Application status page shows interview details (date, time, meeting link, interviewer) when scheduled.

---

## 🔹 NEW UPDATE #1 — Multi-Step AI-Assisted Onboarding (Candidate)

### Overview
A structured onboarding system is introduced for candidates to improve profile completeness, resume parsing, and AI-driven matching.

### UI Requirements

**Component:** `CandidateOnboardingStepper.jsx`

**Steps (4-Step Flow):**
1. **Basic Info**
   - Name
   - Email (readonly if from signup)
   - Phone
   - Location

2. **Professional Details**
   - Skills (tag input)
   - Experience level
   - Preferred roles

3. **Resume Upload + AI Parsing**
   - Upload resume (file or URL)
   - Show parsing loader
   - Extract:
     - Skills
     - Experience
     - Keywords

4. **Review & Submit**
   - Editable summary
   - Profile completeness %
   - Final submit

---

### State Management

Use **Context / Redux (preferred: Context for simplicity)**
```

onboardingState = {  
currentStep: 1,  
profileCompletion: 0,  
parsedData: {  
skills: [],  
experience: "",  
keywords: []  
},  
formData: {}  
}

```

---

### UX Features

- Stepper progress UI
- Save & Resume later
- Validation per step
- Disable forward navigation until valid
- Auto-save on each step

---

### Routing
```

/candidate/:candidateId/onboarding

```

---

### Hooks

Add:

| Hook | Responsibility |
|------|----------------|
| useCandidateOnboarding.js | manage onboarding state, API calls |

---

### API Integration (UI perspective only)

- Save progress → PATCH `/candidate/{id}/onboarding`
- Resume onboarding → GET `/candidate/{id}/onboarding`
- Resume parsing → POST `/candidate/{id}/parse_resume`

---

---

## 🔹 NEW UPDATE #2 — Candidate Route Structure Change

### Previous (Deprecated)
```

/candidate/jobs  
/candidate/dashboard  
/candidate/applications/:id

```

---

### Updated (MANDATORY)

All candidate routes must now follow:
```

/candidate/{candidate-id}/{route}

```

---

### Updated Routes
```

/candidate/:candidateId/jobs  
/candidate/:candidateId/jobs/:id  
/candidate/:candidateId/dashboard  
/candidate/:candidateId/applications/:id  
/candidate/:candidateId/apply/:jobId  
/candidate/:candidateId/onboarding ← NEW

````

---

### Implementation Notes

- `candidateId` must be derived from:
  - CandidateAuthContext
  - OR decoded JWT

- Update all:
  - `navigate()`
  - `<Link />`
  - Route definitions in `App.jsx`

---

### Security Purpose

- Prevent unauthorized access between candidates
- Ensure scoped data fetching
- Align frontend with backend authorization model

---

### Required Changes

#### 1. React Router

Update routes:

```jsx
<Route path="/candidate/:candidateId/dashboard" element={<CandidateDashboard />} />

````
```

#### 2. Navigation

Replace:

```
navigate("/candidate/dashboard")
```

With:

```
navigate(`/candidate/${candidate.id}/dashboard`)
```



#### 3. Hooks

All candidate hooks must accept `candidateId`:

```
fetchDashboard(candidateId)
```


#### 4. API Calls

Ensure endpoints include candidate context where required.


* * *

## 🔹 Candidate Layout Update (Minor Adjustment)

Update `CandidateLayout.jsx`:

* Extract `candidateId` from context
* Use dynamic routing in navbar links:

```JavaScript
<Link to={`/candidate/${candidate.id}/jobs`} />
<Link to={`/candidate/${candidate.id}/dashboard`} />
```

* * *



## Dashboard

- Display: Total Jobs, Active Jobs, Total Candidates, Applications per Job, Interview Pipeline, Hiring Rate.
- Use charts and cards.
- **API:** GET /dashboard/summary (and any other dashboard endpoints as needed).

---

## Settings & Profile

**Pages:** Settings.jsx (hub at /settings), Profile.jsx (/settings/profile).

**Settings:** List of sections; link to Profile; placeholders for Notifications, Security (e.g. “Coming soon”).

**Profile:** Use **useProfile** (GET /profile, PATCH /profile). Display **company name** (from API), not company ID. Editable: name, email. Separate “Change password” section: current password, new password, confirm; require current_password when changing. After successful update, call **updateUser** from AuthContext so navbar and stored user stay in sync. Card-based layout, success/error messages. AuthContext must expose **updateUser(userData)** for this.

**APIs:** GET /profile, PATCH /profile (user: name, email; or current_password, password, password_confirmation).

---

## Company / User Management

**Pages:** Companies.jsx, Users.jsx

**Features:** create companies (owned by the logged-in admin; no separate admin/owner assignment during creation), manage users for owned companies, and switch the active company via the header dropdown.

**APIs:** GET /companies (owned companies), POST /companies (creates a `pending` tenant for the logged-in admin), GET /companies/:id/users, POST /companies/:id/users.

**Permission handling:** GET and POST `/companies/:id/users` return **403 Forbidden** for users who are not Admin or Recruiter for that company. The UI must handle 403 in the company-users hook (e.g. `fetchCompanyUsers`): show a clear message (“You don’t have permission to view users for this company. Only Admins and Recruiters can.”), set users list to empty, and do not rethrow so there is no unhandled rejection when called from `useEffect`.

---

## Job Management UI

**Page:** Jobs.jsx

**Features:** job list, create job, edit job, close job.

**API:** GET /jobs, POST /jobs, PUT /jobs/:id, DELETE /jobs/:id

- Save progress → PATCH `/candidate/{id}/onboarding`
- Resume onboarding → GET `/candidate/{id}/onboarding`
- Resume parsing → POST `/candidate/{id}/parse_resume`

---

## Candidate Management UI

**Page:** Candidates.jsx

**Features:** candidate list, candidate profile, resume link, AI match score display.

**API:** GET /candidates, POST /candidates, PUT /candidates/:id

---

## Application Pipeline

**Page:** Applications.jsx

**Features:** pipeline view, candidate job applications, status updates.

**Statuses:** applied, screening, interview, rejected, hired.

---

## Interview Module

**Page:** Interviews.jsx

**Features:** interview scheduling, interview round management, interviewer assignment.

**API:** POST /interviews, GET /interviews

---

## Feedback & Rating

**Page:** Feedback.jsx

**Features:** submit interview feedback, rating system, hiring recommendation.

**API:** POST /feedback (and GET feedback where applicable)

---

## Role-Based Access Control (RBAC)

**Roles (from API):** Super Admin, Admin, Recruiter, Hiring Manager, Interviewer. User object from login and GET /profile includes **roles** (array of strings).

**Permission layer:** `src/lib/permissions.js` defines a permission matrix (e.g. `canViewJobs`, `canManageJobs`, `canViewDashboard`). `src/hooks/usePermissions.js` returns these flags for the current user. Use for conditional UI and route guards.

**Sidebar:** Show only nav items the user is allowed to see (e.g. Interviewer sees only Interviews and Feedback; Hiring Manager sees Dashboard, Jobs, Candidates, Applications, Interviews, Feedback, Reports; Admin sees all including Companies, Users, Settings).

**Route protection:** `RoleProtectedRoute` wraps recruiter routes. If the current path requires a permission the user doesn’t have, redirect to the first allowed path (e.g. Interviewer without dashboard access is sent to /interviews). Default route "/" and "*" redirect authenticated users to their first allowed path (not always /dashboard).

### Super Admin module (platform-wide)

**Routes:** `/super-admin/*` (only Super Admin can access)

**UI:** Separate Super Admin layout + sidebar with:
- Companies
- Users
- System Analytics
- Header profile dropdown (Profile, Logout)

**API endpoints (Super Admin):**
- `GET /super-admin/companies`
- `POST /super-admin/companies`
- `PUT /super-admin/companies/:id` (supports toggling `active`)
- `GET /super-admin/users`
- `GET /super-admin/analytics/summary`

**Frontend enforcement:**
- Add `SuperAdminRoute` guard that blocks non-super-admin users from `/super-admin/*`.
- Hide the regular recruiter sidebar when viewing the Super Admin module (use a dedicated layout).
- Add `/super-admin/profile` route (Super Admin profile page) and wire header dropdown to it.

**Important edge case (localStorage sessions):**
- If an older stored recruiter session exists without `user.roles`, the UI should avoid redirect loops. `RoleProtectedRoute` should skip RBAC redirects until roles are available; backend remains the source of truth.

**Stability notes:**
- Hooks that auto-fetch in `useEffect` should avoid **unhandled promise rejections** (use `fetchX().catch(() => {})`) while still setting error state.
- Auth contexts should avoid unnecessary state updates when receiving an auth-change event with unchanged payload.

**Actions:** Hide or disable create/edit/delete buttons based on permissions (e.g. "Create job" only when `canManageJobs`; "Update status" on applications when `canUpdateApplication`; "Schedule interview" when `canManageInterviews`). Backend remains the source of truth and returns 403 for disallowed API calls.

---

## Routing

Use React Router.

**Routes (recruiter):** /login, /register, /pending-approval, /dashboard, /companies, /users, /jobs, /candidates, /applications, /interviews, /feedback, /reports, /settings, /settings/profile

**Routes (candidate):**
/candidate/:candidateId/jobs  
/candidate/:candidateId/jobs/:id  
/candidate/:candidateId/dashboard  
/candidate/:candidateId/applications/:id  
/candidate/:candidateId/apply/:jobId  
/candidate/:candidateId/onboarding ← NEW

**ProtectedRoute** requires recruiter auth (redirect to /login). **RoleProtectedRoute** (used inside ProtectedRoute) enforces RBAC and redirects to the user’s first allowed path when they lack permission for the current route. **CandidateProtectedRoute** requires candidate auth (redirect to /candidate/login).

---

## Requirements Summary

- Modular React architecture
- Hooks-based API interaction
- Reusable UI components
- Clean admin dashboard layout
- Responsive design
- JWT authentication support
- Graceful handling of 403 (and other API errors) with clear user messages and no unhandled rejections in hooks
- **lucide-react** for all icons (Sidebar, Dashboard cards, FormModal close, etc.); no emoji icons
- **RBAC:** Sidebar and routes restricted by role; create/edit/delete actions hidden when user lacks permission; roles from login/profile
- **Theme:** Consistent blue/white/dark-grey styling across navbar, sidebar, buttons, cards, tables, and forms

---

## Deliverables

Generate:

1. Full React project structure
2. All pages and components
3. Custom hooks (with proper 403/error handling where noted)
4. Axios API service
5. Router configuration

**Run instructions:**

```bash
npm install
npm run dev
```

**Run with Docker** (API + DB + Vite from repo root):

```bash
cp .env.example .env   # optional
docker compose up --build
```

Then open **`http://localhost:5173`** (frontend) and ensure the API is up on **`http://localhost:3000`** or via **`/api`** proxy as configured. See root **`README.md`** for **`make console`**, logs, and troubleshooting.

Design the UI similar to a modern ATS recruiting dashboard used by recruiting teams.

---

*Last updated: Root `README.md` + `Makefile` (`make start`/`stop`/`up`/`logs`/`restart`/`console`); wrapper compose `name: recruiting-ai` + `include`; Docker + Vite `/api` proxy (`VITE_DOCKER`, `VITE_API_URL=http://localhost:5173/api`, `node:process` `env` in `vite.config.js`); Super Admin module; RBAC (`RoleProtectedRoute`, `SuperAdminRoute`); `CompanySwitcher` + `X-Company-ID`; pending gating; candidate `GET /candidate/jobs` / `GET /candidate/jobs/:id`; blue/white/dark-grey theme.*
