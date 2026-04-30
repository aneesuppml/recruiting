
# 🚀 ENHANCED REACT GUIDELINES (ATS-SPECIFIC)


**This project has frontend module has a React with Vanilla Javascript based project.**
---
**package.json file of the frontend project to understand all the modules installed**

```json
{
  "name": "recruiting-ai-frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.13.6",
    "lucide-react": "^0.577.0",
    "react": "^19.2.4",
    "react-dom": "^19.2.4",
    "react-router-dom": "^7.13.1"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.4",
    "@tailwindcss/postcss": "^4.2.1",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.0",
    "autoprefixer": "^10.4.27",
    "eslint": "^9.39.4",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.4.0",
    "postcss": "^8.5.8",
    "tailwindcss": "^4.2.1",
    "vite": "^8.0.0"
  }
}

```

# 🧠 1. Core Philosophy (Updated for YOUR Project)

> **Modules = Business Domains (Auth, Company, Job, Candidate, Application, Interview)**
> **Frontend structure MUST mirror backend modules**

This is critical.

👉 Your backend:

```bash
/modules/job
/modules/company
```

👉 Your frontend MUST match:

```bash
/features/job
/features/company
```

---

# 🧱 2. Updated Folder Structure for Frontend

Replace generic `landing` example with **real system modules**:

```bash
/src
├── /app
│   ├── App.jsx                         # Root component, providers wrapper
│   └── router.jsx                      # All route definitions, role-based grouping
│
├── /assets
│   ├── /images
│   ├── /icons
│   └── /fonts
│
├── /config
│   ├── api.js                          # Axios instance, interceptors, token attach
│   └── constants.js                    # Enums — pipeline stages, roles, statuses
│
├── /hooks                              # Shared hooks used across multiple features
│
├── /services                           # All API call functions, one file per module
│
├── /store                              # Global state slices (Zustand / Redux)
│
├── /types                              # Shared JS prop shapes / JSDoc type definitions
│
├── /utils                              # Pure helper functions — formatters, validators
│
└── /features
    ├── /landing                        # Public landing page for visitors
    │   ├── /pages
    │   └── /components
    │
    ├── /auth                           # Login, signup, OAuth, invite registration
    │   ├── /pages
    │   ├── /components
    │   ├── /hooks
    │   │   ├── useLogin.js
    │   │   ├── useSignup.js
    │   │   └── useAuth.js
    │   └── authConstants.js            # Auth-specific constants (token keys, etc.)
    │
    ├── /super-admin                    # Super admin — company approvals only
    │   ├── /pages
    │   ├── /components
    │   └── /hooks
    │
    ├── /company                        # Company profile, dashboard, settings
    │   ├── /pages
    │   ├── /components
    │   ├── /hooks
    │   │   ├── useCompanyProfile.js
    │   │   └── useCompanyDashboard.js
    │   └── companyConstants.js         # Company-specific status values, wizard steps
    │
    ├── /users                          # Recruiter & Interviewer management by Admin
    │   ├── /pages
    │   ├── /components
    │   └── /hooks
    │       ├── useUsers.js
    │       └── useInvitations.js
    │
    ├── /jobs                           # Job CRUD for recruiter + job board for candidate
    │   ├── /pages
    │   ├── /components
    │   ├── /hooks
    │   │   ├── useJobs.js
    │   │   └── useJobForm.js
    │   └── jobConstants.js             # Job status values, experience levels, departments
    │
    ├── /candidate                      # Candidate profile, wizard, applications
    │   ├── /pages
    │   ├── /components
    │   │   └── /wizard                 # 4-step onboarding wizard components
    │   ├── /hooks
    │   │   ├── useProfile.js
    │   │   ├── useApplications.js
    │   │   └── useProfileCompletion.js
    │   └── candidateConstants.js       # Wizard step config, profile field weights
    │
    ├── /pipeline                       # Kanban board, stage transitions, candidate cards
    │   ├── /pages
    │   ├── /components
    │   ├── /hooks
    │   │   ├── usePipeline.js
    │   │   └── useStageTransition.js
    │   └── pipelineConstants.js        # Stage order, valid transitions, stage labels
    │
    ├── /interviews                     # Scheduling, feedback, interviewer dashboard
    │   ├── /pages
    │   ├── /components
    │   ├── /hooks
    │   │   ├── useInterviews.js
    │   │   └── useFeedback.js
    │   └── interviewConstants.js       # Round types, feedback recommendation values
    │
    └── /analytics                      # Dashboard charts, overview metrics
        ├── /pages
        ├── /components
        └── /hooks
            └── useAnalytics.js
```

---

# 🧠 3. NEW: Role-Based Architecture (IMPORTANT)

Your system has multiple roles:

* Candidate
* Company (Admin, Recruiter, Interviewer)

👉 Structure UI accordingly:

## Layout-based separation

```bash
/layouts
  candidate.layout.tsx
  company.layout.tsx
```

---

## Routing example

```tsx
<Route element={<CandidateLayout />}>
  <Route path="/jobs" element={<JobListPage />} />
</Route>

<Route element={<CompanyLayout />}>
  <Route path="/dashboard" element={<CompanyDashboard />} />
</Route>
```

---

# 🔄 4. API Integration (Aligned with Backend)

Your backend uses:

```http
/api/jobs
/api/companies/me
/api/applications/me
```

👉 Your frontend MUST reflect that in services:

```ts
// job.api.ts
export const getJobs = (params) =>
  api.get('/jobs', { params });
```

---

## React Query usage

```ts
export const useJobsQuery = (filters) =>
  useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => getJobs(filters)
  });
```

---

# 🧠 5. Data Ownership Rules (CRITICAL)

| Type             | Tool        |
| ---------------- | ----------- |
| Server Data      | React Query |
| UI State         | useState    |
| Global App State | Redux       |

---

## ❌ Don’t do this:

* Store API data in Redux

---

## ✅ Do this:

* React Query → jobs, applications, interviews
* Redux → auth, theme, global flags

---

# 🔐 6. Auth Handling (Aligned with Backend)

Backend uses:

```http
Authorization: Bearer <token>
```

👉 Axios interceptor:

```ts
api.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

---

# 🧱 7. Form Handling (Your Wizard System)

Your system has:

* Candidate 4-step wizard
* Company 2-step wizard

👉 Structure:

```bash
/features/candidate
  /pages
    profile-step-1.js
    profile-step-2.js
```

---

## Use:

* React Hook Form
* Zod schemas per step

---

# 📊 8. Dashboard Pattern (VERY IMPORTANT)

Dashboard is:

* Aggregated data
* Multiple APIs combined

👉 Container handles orchestration:

```tsx
export function CompanyDashboardContainer() {
  const stats = useStatsQuery();
  const jobs = useJobsQuery();

  return <DashboardView stats={stats} jobs={jobs} />;
}
```

---

# 🧠 9. Smart vs Dumb Components (Reinforced)

## Components (UI only)

```tsx
<JobCard title="Frontend Dev" />
```

## Containers (logic)

```tsx
const jobs = useJobsQuery();
```

👉 NEVER mix these

---

# ⚠️ 10. NEW Anti-Patterns (ATS-specific)

Avoid:

❌ Fetching data inside components
❌ Mixing candidate + company logic
❌ Hardcoding API URLs
❌ Large pages with logic
❌ Using Redux for everything
❌ Cross-feature imports

---

# 🔄 11. Feature Communication Rules

👉 Features should NOT depend on each other directly

Instead:

* Use shared hooks
* Use API layer

---

# 🧪 12. Testing (Refined)

Focus on:

* Containers (logic)
* Forms (validation)
* API flows

Use:

* MSW for API mocking

---

# 🎯 13. Naming Conventions (Strict)

| Type      | Format           |
| --------- | ---------------- |
| File      | `kebab-case.tsx` |
| Component | `PascalCase`     |
| Hook      | `useSomething`   |
| Query     | `useJobsQuery`   |

---

# 🚀 14. Development Workflow (Aligned with Backend)

Build feature-by-feature:

1. Auth
2. Company
3. Job
4. Candidate
5. Application
6. Interview

👉 Same order as backend

---

# 🧠 FINAL UPGRADE (MOST IMPORTANT)

> **Frontend must mirror backend modules 1:1**

| Backend            | Frontend            |
| ------------------ | ------------------- |
| `/modules/job`     | `/features/job`     |
| `/modules/company` | `/features/company` |

---
