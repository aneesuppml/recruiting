# Recruiting AI — Full Application Documentation

> **Version:** 1.0 · **Last Updated:** April 2026 · **Stack:** Ruby on Rails 7.2 · React (Vite) · PostgreSQL 16

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Use Cases](#2-use-cases)
3. [Application Architecture](#3-application-architecture)
4. [Requirement Analysis](#4-requirement-analysis)
5. [Functional Components](#5-functional-components)
6. [Non-Functional Components](#6-non-functional-components)
7. [Full Implementation Plan](#7-full-implementation-plan)
8. [Technology Stack](#8-technology-stack)
9. [Deployment Architecture](#9-deployment-architecture)

---

## 1. Project Overview

**Recruiting AI** is a full-stack SaaS platform that streamlines the hiring pipeline for companies and external job seekers. It provides:

- A **recruiter/HR portal** (internal) where companies manage jobs, candidates, applications, interviews, and feedback — protected by role-based access control (RBAC).
- A **candidate-facing portal** (external) where job seekers can sign up, complete a guided onboarding wizard, browse the public job board, apply to positions, and track their application status.
- **AI-assisted scoring** where candidate resumes are automatically parsed and scored against job descriptions to surface top candidates.
- A **Super Admin panel** giving platform operators full visibility and governance over all tenants (companies).

The platform is multi-tenant at the company level — each recruiter/HR user belongs to exactly one company, and all data (jobs, candidates, applications) is strictly scoped to that company.

---

## 2. Use Cases

### 2.1 Recruiter / HR Team

| Actor | Use Case | Description |
|---|---|---|
| Admin | Register company | Sign up with company details; account requires Super Admin approval before access is granted. |
| Admin | Manage users | Invite and assign roles (Recruiter, Hiring Manager, Interviewer) to team members. |
| Recruiter | Post jobs | Create job postings with title, description, department, location, required skills, and experience level. |
| Recruiter | Manage candidates | Add, view, update, and remove candidates within their company scope. |
| Recruiter | Review applications | View all applications for company jobs; filter by status, job, or candidate. |
| Recruiter | Schedule interviews | Create interview records; assign round type, interviewer, scheduled time, and meeting link. |
| Recruiter | View top candidates | Retrieve AI-ranked candidates for a specific job based on resume–JD match score. |
| Hiring Manager | View pipeline | See the dashboard summary, application pipeline status, and report metrics. |
| Interviewer | Submit feedback | View assigned interviews and submit structured feedback (rating, strengths, weaknesses, recommendation). |
| Admin | View dashboard | See aggregate stats — total jobs, active jobs, total candidates, total applications, and hiring conversion metrics. |

### 2.2 Candidate (External)

| Actor | Use Case | Description |
|---|---|---|
| Candidate | Sign up / Log in | Register an account with name, email, phone, and password. |
| Candidate | Complete onboarding | 4-step wizard: (1) Basic Info, (2) Resume / Skills (AI parsed), (3) Professional Links, (4) Job Preferences. |
| Candidate | Browse job board | View all active (published) jobs; filter by title, location, skill, or experience level. |
| Candidate | Apply to jobs | Submit an application with optional resume URL and cover note. |
| Candidate | Track applications | View application status, AI score, and scheduled interview details from the dashboard. |
| Candidate | Manage profile | Upload profile picture and resume file; edit profile sections post-onboarding. |
| Candidate | Skip onboarding | Skip the wizard entirely; profile completion score is computed regardless. |

### 2.3 Super Admin

| Actor | Use Case | Description |
|---|---|---|
| Super Admin | View all companies | List every registered tenant with their admin user details, status, and metadata. |
| Super Admin | Approve / Reject companies | Flip company status between `pending`, `active`, and `rejected`. |
| Super Admin | View all users | Platform-wide user listing. |
| Super Admin | View analytics | Aggregate platform KPIs — total companies, users, jobs, candidates, applications, interviews. |

---

## 3. Application Architecture

### 3.1 High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                           │
│  ┌────────────────────────┐  ┌──────────────────────────┐   │
│  │  Recruiter Portal      │  │  Candidate Portal        │   │
│  │  React + Vite (SPA)    │  │  Same SPA, diff routes   │   │
│  └────────────┬───────────┘  └──────────────┬───────────┘   │
└───────────────┼──────────────────────────────┼──────────────┘
                │  HTTP/REST (JSON)            │
                │  Authorization: Bearer JWT   │
┌───────────────▼──────────────────────────────▼──────────────┐
│                    API LAYER (Rails 7.2)                     │
│  Puma Web Server · JSON-only API (no HTML rendering)        │
│                                                             │
│  ┌─────────────────┐  ┌────────────────────────────────┐    │
│  │ Auth Middleware  │  │    RBAC Middleware (Concerns)  │    │
│  │ JWT + BCrypt     │  │    Authenticatable / Authoriz  │    │
│  └───────┬─────────┘  └───────────────────────────────┘    │
│          │                                                  │
│  ┌───────▼──────────────────────────────────────────────┐   │
│  │             Controllers                              │   │
│  │  Auth · Candidate Auth · Jobs · Applications        │   │
│  │  Interviews · Feedback · Dashboard · Companies      │   │
│  │  Candidates · Profiles · Super Admin                │   │
│  └───────┬──────────────────────────────────────────────┘   │
│          │                                                  │
│  ┌───────▼──────────────────────────────────────────────┐   │
│  │         Services & Background Jobs                   │   │
│  │  JwtService · ResumeParserService                   │   │
│  │  ApplicationProcessingJob (Active Job)              │   │
│  └───────┬──────────────────────────────────────────────┘   │
│          │                                                  │
│  ┌───────▼──────────────────────────────────────────────┐   │
│  │         Models (Active Record)                       │   │
│  │  User · Company · Role · Membership · Job           │   │
│  │  Candidate · Application · Interview · Feedback     │   │
│  └───────┬──────────────────────────────────────────────┘   │
└──────────┼──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│               DATA LAYER                                    │
│  PostgreSQL 16 (Active Storage blobs for file uploads)      │
│  Active Storage (local disk / cloud) for resume files       │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Component Responsibilities

| Layer | Component | Responsibility |
|---|---|---|
| Frontend | React (Vite) SPA | Routing, auth context, UI rendering |
| Frontend | AuthContext | Stores recruiter JWT and user object in localStorage |
| Frontend | CandidateAuthContext | Stores candidate JWT and candidate object |
| Frontend | OnboardingContext | Tracks wizard step state |
| Frontend | ProtectedRoute / RoleProtectedRoute | Guards recruiter routes |
| Frontend | CandidateProtectedRoute / OnboardingGuard | Guards candidate routes |
| Backend | ApplicationController | Base controller (no authentication by default) |
| Backend | Authenticatable (concern) | Recruiter JWT validation + company context resolution |
| Backend | CandidateAuthenticatable (concern) | Candidate JWT validation |
| Backend | Authorizable (concern) | RBAC permission gate methods |
| Backend | CompanyScope (concern) | Resolves `current_company` from header or user |
| Backend | JwtService | Encodes / decodes HS256 JWT tokens (24 h expiry) |
| Backend | ResumeParserService | Extracts text and skills from resume content |
| Backend | ApplicationProcessingJob | Async AI scoring; runs after candidate application |
| Database | PostgreSQL | Persistent storage for all entities |
| Storage | Active Storage | Resume files and profile pictures (local disk in dev) |

---

## 4. Requirement Analysis

### 4.1 Functional Requirements

#### Authentication & Authorization
- FR-01: Recruiters/Admin shall register with company details; company starts in `pending` status.
- FR-02: Super Admin must approve a company before the recruiter can access any protected resource.
- FR-03: Authentication shall use stateless JWT tokens (24-hour TTL).
- FR-04: Candidates shall authenticate via a separate endpoint and JWT payload key (`candidate_id`).
- FR-05: All recruiter endpoints require a valid `Authorization: Bearer <token>` header.
- FR-06: RBAC gates shall enforce role-based access for each resource action.

#### Company Management
- FR-07: Each company has a unique domain, name, address, contact details, and status (`pending`, `active`, `rejected`).
- FR-08: An admin user is the primary owner of a company (`admin_user_id`).
- FR-09: Super Admin can change company status; active companies get full access.

#### Job Management
- FR-10: Jobs belong to a company and are created by a user.
- FR-11: Jobs have statuses: `draft`, `published`, `closed`.
- FR-12: Candidates can only see `published` jobs on the public/candidate job board.
- FR-13: Recruiters can filter, create, update, and delete jobs.

#### Candidate Management
- FR-14: Two types of candidates exist: (a) internally created by recruiters (`company_id` set), (b) externally registered (`company_id = null`).
- FR-15: External candidates complete a 4-step onboarding wizard.
- FR-16: Resume files are uploaded via Active Storage and parsed to extract skills.
- FR-17: Profile completion percentage (0–100) and profile strength score are computed dynamically.

#### Application Pipeline
- FR-18: An application links a candidate to a job and tracks its `status`.
- FR-19: Application statuses: `applied → screening → shortlisted → interview → under_review → offer → hired / rejected`.
- FR-20: When a candidate submits an application, an async job runs AI resume scoring.
- FR-21: AI score is stored as `ai_score` on the application and `ai_match_score` on the candidate.

#### Interviews & Feedback
- FR-22: Interviews are linked to applications and include round type, interviewer, scheduled time, and meeting link.
- FR-23: Interviewers see only interviews assigned to them.
- FR-24: Feedback is submitted per interview with rating (1–5), strengths, weaknesses, and recommendation.

#### Dashboard & Reports
- FR-25: Dashboard summary provides aggregate counts (jobs, candidates, applications).
- FR-26: Pipeline endpoint shows application counts grouped by status.
- FR-27: Reports endpoint shows interview completion rate and overall hiring rate.

#### Super Admin
- FR-28: Super Admin has platform-wide access to all companies, users, and analytics.

### 4.2 Non-Functional Requirements

Refer to [Section 6](#6-non-functional-components) for the complete breakdown.

---

## 5. Functional Components

### 5.1 Backend Controllers

| Controller | Prefix | Auth | Key Actions |
|---|---|---|---|
| `AuthController` | `/` | None | `signup`, `login` |
| `CandidateAuthController` | `/candidate/` | None | `signup`, `login` |
| `JobsController` | `/jobs` | Recruiter JWT | CRUD + status filter |
| `CandidatesController` | `/candidates` | Recruiter JWT | CRUD + company-scoped index |
| `ApplicationsController` | `/applications` | Recruiter JWT | CRUD + multi-filter index |
| `InterviewsController` | `/interviews` | Recruiter JWT | CRUD + interviewer scoping |
| `FeedbacksController` | `/feedbacks` | Recruiter JWT | CRUD + interview scoping |
| `DashboardController` | `/dashboard` | Recruiter JWT | summary, pipeline, reports |
| `CompaniesController` | `/companies` | Recruiter JWT | CRUD + status endpoint |
| `CompanyUsersController` | `/companies/:id/users` | Recruiter JWT | List and invite users |
| `ProfilesController` | `/profile` | Recruiter JWT | Show + update current user |
| `CandidateOnboardingController` | `/candidate/:id/onboarding` | Candidate JWT | show, update, save_step, skip |
| `CandidateProfilesController` | `/candidate/:id/profile` | Candidate JWT | show, update, upload_resume, upload_profile_picture |
| `CandidateJobsController` | `/candidate/:id/jobs` | Candidate JWT | index, show |
| `CandidateApplicationsController` | `/candidate/:id/dashboard` | Candidate JWT | index, show, create |
| `JobCandidatesController` | `/jobs/:id/top_candidates` | Recruiter JWT | AI-ranked candidates list |
| `PublicJobsController` | `/public/jobs` | None | public job board |
| `SuperAdmin::CompaniesController` | `/super-admin/companies` | Super Admin JWT | index, create, update |
| `SuperAdmin::UsersController` | `/super-admin/users` | Super Admin JWT | index |
| `SuperAdmin::AnalyticsController` | `/super-admin/analytics/summary` | Super Admin JWT | summary |

### 5.2 Frontend Pages & Routes

#### Recruiter / HR Portal
| Route | Page Component | Access |
|---|---|---|
| `/` | `ProductLanding` | Public (unauthenticated) |
| `/login/internal` | `Login` | Public |
| `/register` | `Register` | Public |
| `/pending-approval` | `PendingApproval` | Recruiter JWT (pending companies) |
| `/dashboard` | `Dashboard` | Recruiter (Admin, Recruiter, Hiring Manager) |
| `/jobs` | `Jobs` | Recruiter |
| `/candidates` | `Candidates` | Recruiter |
| `/applications` | `Applications` | Recruiter |
| `/interviews` | `Interviews` | Recruiter / Interviewer |
| `/feedback` | `Feedback` | All recruiter roles |
| `/reports` | `Reports` | Recruiter (Admin, Hiring Manager) |
| `/settings` | `Settings` | Recruiter |
| `/settings/profile` | `Profile` | Recruiter |
| `/companies` | `Companies` | Admin / Super Admin |
| `/users` | `Users` | Admin |

#### Candidate Portal
| Route | Page Component | Access |
|---|---|---|
| `/candidate/jobs` | `JobBoard` | Public |
| `/candidate/jobs/:id` | `JobDetails` | Public |
| `/candidate/login` | `CandidateLogin` | Public |
| `/candidate/signup` | `CandidateSignup` | Public |
| `/candidate/:id/onboarding` | `CandidateOnboarding` | Candidate JWT |
| `/candidate/:id/dashboard` | `CandidateDashboard` | Candidate JWT + onboarded |
| `/candidate/:id/profile` | `CandidateProfile` | Candidate JWT + onboarded |
| `/candidate/:id/applications/:id` | `ApplicationStatus` | Candidate JWT + onboarded |
| `/candidate/:id/apply/:jobId` | `ApplyJob` | Candidate JWT + onboarded |

#### Super Admin
| Route | Page Component | Access |
|---|---|---|
| `/super-admin/companies` | `SuperAdminCompanies` | Super Admin role |
| `/super-admin/users` | `SuperAdminUsers` | Super Admin role |
| `/super-admin/analytics` | `SuperAdminAnalytics` | Super Admin role |

### 5.3 Services

#### `JwtService`
- `encode(payload, exp: 24.hours.from_now)` — creates a signed HS256 token.
- `decode(token)` — validates and returns the payload; returns `nil` on invalid/expired.
- Secret key: `Rails.application.secret_key_base`.

#### `ResumeParserService`
- `extract_text(input)` — returns input as-is if `> 100 chars`, otherwise placeholder.
- `extract_skills(text)` — naive tokenisation; filters noise words (http, www, etc.); returns up to 30 unique tokens.
- `compute_match_score(candidate, job)` — keyword overlap percentage between candidate skills and job description words.

### 5.4 Background Jobs

#### `ApplicationProcessingJob`
- Triggered via `ApplicationProcessingJob.perform_later(application_id)` immediately after a candidate submits an application.
- Extracts resume text, parses skills, stores them on the candidate.
- Computes AI match score (resume vs. job description) and stores `ai_score` on the application.

### 5.5 Models & Key Logic

| Model | Key Associations | Notable Logic |
|---|---|---|
| `User` | belongs_to Company; has_many Roles through Memberships; has_many Interviews as interviewer | `admin?`, `recruiter?`, `interviewer?`, `hiring_manager?`, `super_admin?` helper methods |
| `Company` | has_many Users; belongs_to admin_user (User) | `status` ∈ {pending, active, rejected}; `active` boolean |
| `Role` | has_many Users through Memberships | Unique name index |
| `Membership` | joins User ↔ Role | Unique constraint on user_id + role_id |
| `Job` | belongs_to Company; has_many Applications, Candidates (through Applications) | `active` scope = published; validates title, description, status, department, location |
| `Candidate` | belongs_to Company (optional); has_many Applications; has_one_attached :profile_picture, :resume_file | `compute_profile_completion!` — 7-factor weighted score; `ONBOARDING_STEPS = 4` |
| `Application` | belongs_to Job, Candidate, User | Unique constraint on job_id + candidate_id; AI score + parsed_skills stored |
| `Interview` | belongs_to Application; belongs_to interviewer (User) | round_type, scheduled_at, meeting_link, status |
| `Feedback` | belongs_to Interview | rating (1-5), recommendation ∈ {strong_hire, hire, no_hire, strong_no_hire} |

---

## 6. Non-Functional Components

### 6.1 Security

| Control | Implementation |
|---|---|
| Authentication | Stateless JWT (HS256, 24-hour TTL) — `JwtService` |
| Password storage | BCrypt via `has_secure_password` (Rails built-in) |
| RBAC | `Authorizable` concern; role checks before every protected action |
| Company isolation | `CompanyScope` concern enforces tenant boundary on every query |
| CORS | `rack-cors` gem; configured origins via `CORS_ORIGINS` env var |
| Pending tenants | Pending/rejected companies can only access `/profile` and `/company/status` |
| File uploads | Active Storage with server-side key; no direct public URLs without Rails signed URL generation |

### 6.2 Scalability

| Concern | Approach |
|---|---|
| Async processing | Active Job (`ApplicationProcessingJob`) decoupled from request cycle |
| Connection pooling | Puma threaded server; `RAILS_MAX_THREADS` controls DB pool size |
| Database indexes | Composite and partial indexes on all FK columns and common filter columns |
| Stateless API | JWT means no server-side session storage; horizontal scaling is trivial |

### 6.3 Maintainability

| Practice | Detail |
|---|---|
| Frozen string literals | All Ruby files use `# frozen_string_literal: true` |
| Concerns | Auth/authz logic extracted to reusable modules |
| Single-source schema | `db/schema.rb` is the authoritative DB definition |
| Strong params | Every controller uses explicit strong parameter permit lists |
| Service objects | Business logic in `services/` directory, not controllers |
| Background jobs | `app/jobs/` separate from controllers |

### 6.4 Performance

| Area | Measure |
|---|---|
| N+1 prevention | `includes(job: :company)` in candidate application queries |
| Indexed lookups | All FK and commonly-filtered columns have DB indexes |
| Candidate scoring | Score computation is batched in async job, not inline with request |
| Puma concurrency | Multi-threaded; configured via `puma.rb` |

### 6.5 Observability & Developer Experience

- Health check endpoint: `GET /up` (Rails built-in)
- Swagger/OpenAPI UI: `GET /api-docs`
- Environment-driven configuration (`DATABASE_HOST`, `POSTGRES_USER`, `SECRET_KEY_BASE`, `CORS_ORIGINS`)
- Docker Compose setup for fully reproducible local development
- Faker-powered seed data for development/testing

---

## 7. Full Implementation Plan

### Phase 1 — Foundation

1. **Rails API scaffold** — `rails new --api --database=postgresql`
2. **Database configuration** — `database.yml` with env-var overrides for host, credentials, DB name
3. **Gem setup** — `pg`, `bcrypt`, `jwt`, `rack-cors`, `puma`, `faker`, `bootsnap`
4. **Core models** — User, Company, Role, Membership
5. **JWT service** — `JwtService.encode` / `decode` with 24 h TTL
6. **Auth controller** — Recruiter signup (creates company in `pending` status) + login
7. **Authenticatable concern** — JWT validation; resolves `current_user` and `current_company`
8. **CORS configuration** — rack-cors; allow `Authorization` and `X-Company-ID` headers

### Phase 2 — Recruiter Core Features

9. **RBAC** — `Authorizable` concern + `CompanyScope` concern
10. **Job management** — `Job` model + `JobsController` (CRUD, status filter)
11. **Candidate management** — `Candidate` model + `CandidatesController` (CRUD, company-scoped)
12. **Application pipeline** — `Application` model + `ApplicationsController` (CRUD, multi-filter)
13. **Interview scheduling** — `Interview` model + `InterviewsController` (CRUD, interviewer scoping)
14. **Feedback system** — `Feedback` model + `FeedbacksController`
15. **Dashboard** — summary, pipeline (grouped by status), reports (conversion rates)

### Phase 3 — AI Resume Scoring

16. **Resume parser service** — `extract_text`, `extract_skills`, `compute_match_score`
17. **Parse resume endpoint** — `POST /candidates/:id/parse_resume`
18. **Application processing job** — async scoring on candidate application; updates `ai_score` and `parsed_skills`
19. **Top candidates endpoint** — `GET /jobs/:id/top_candidates` ranked by AI score

### Phase 4 — Candidate Self-Service Portal

20. **Candidate auth** — `CandidateAuthController` (signup/login) with `candidate_id` JWT payload
21. **CandidateAuthenticatable concern** — separate JWT validation for candidate routes
22. **4-step onboarding wizard** — `CandidateOnboardingController` (show, update, save_step, skip)
    - Step 1: Basic info (name, phone, location)
    - Step 2: Resume + AI skill extraction
    - Step 3: Professional links (LinkedIn, GitHub, portfolio)
    - Step 4: Job preferences (role, location, salary range, preferred skills)
23. **Profile completion scoring** — `compute_profile_completion!` on `Candidate` model
24. **Candidate profile management** — `CandidateProfilesController` (show, update, upload_resume, upload_profile_picture)
25. **Active Storage** — attach `resume_file` and `profile_picture` on Candidate
26. **Public job board** — `PublicJobsController` (no auth required)
27. **Candidate job board** — `CandidateJobsController` (candidate JWT; filter by title/location/skills/level)
28. **Candidate applications** — `CandidateApplicationsController` (index, show, create + async job trigger)

### Phase 5 — Super Admin Panel

29. **Super Admin base controller** — `SuperAdmin::BaseController` with `require_super_admin!`
30. **Company management** — `SuperAdmin::CompaniesController` (list all, approve/reject, create)
31. **User management** — `SuperAdmin::UsersController` (platform-wide user listing)
32. **Analytics** — `SuperAdmin::AnalyticsController` (aggregate platform KPIs)

### Phase 6 — Frontend

33. **React + Vite SPA** — Vite project with React Router 6
34. **Auth contexts** — `AuthContext` (recruiter), `CandidateAuthContext`, `OnboardingContext`
35. **Route guards** — `ProtectedRoute`, `RoleProtectedRoute`, `CandidateProtectedRoute`, `OnboardingGuard`, `PendingCompanyRoute`, `SuperAdminRoute`
36. **Recruiter portal pages** — Dashboard, Jobs, Candidates, Applications, Interviews, Feedback, Reports, Settings, Profile, Companies, Users
37. **Candidate portal pages** — JobBoard, JobDetails, CandidateSignup, CandidateLogin, CandidateOnboarding (4-step wizard), CandidateDashboard, CandidateProfile, ApplicationStatus, ApplyJob
38. **Super Admin pages** — SuperAdminCompanies, SuperAdminUsers, SuperAdminAnalytics
39. **Product landing page** — `ProductLanding` served to unauthenticated visitors at root

### Phase 7 — DevOps & Productionisation

40. **Docker** — `Dockerfile` (dev), `Dockerfile.production` for Rails; `Dockerfile` for Vite
41. **Docker Compose** — orchestrate `db` (Postgres 16), `backend` (Rails), `frontend` (Vite)
42. **Environment variables** — `.env.example` template; secret management guidance
43. **Database seeds** — Faker-powered realistic seed data (3 companies, 15+ users, 15 jobs, 50+ candidates, 100+ applications, interviews, feedback)
44. **API documentation** — OpenAPI YAML + Swagger UI at `/api-docs`
45. **Health check** — `GET /up`

---

## 8. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Backend framework | Ruby on Rails | 7.2.x (API mode) |
| Language | Ruby | 3.x (see `.ruby-version`) |
| Database | PostgreSQL | 16 (Alpine Docker image) |
| Web server | Puma | ≥ 5.0 |
| Authentication | JWT (`jwt` gem) + BCrypt (`bcrypt` gem) | HS256 tokens |
| File storage | Rails Active Storage | Local disk (dev); configurable for cloud |
| CORS | `rack-cors` | env-configured allowed origins |
| Frontend framework | React | 18.x |
| Build tool | Vite | Latest |
| Routing | React Router | v6 |
| Containerisation | Docker + Docker Compose | Postgres 16, Rails, Vite |
| Test data | Faker gem | Dev/test seed generation |
| Code style | RuboCop (rubocop-rails-omakase) | |
| Security scan | Brakeman | |

---

## 9. Deployment Architecture

```
                    ┌──────────────┐
                    │   Internet   │
                    └──────┬───────┘
                           │
              ┌────────────▼────────────┐
              │   Reverse Proxy / CDN   │
              │  (Nginx / Cloudflare)   │
              └──────┬─────────┬────────┘
                     │         │
          ┌──────────▼───┐  ┌──▼──────────────┐
          │   Frontend    │  │   Rails API      │
          │  Static Build │  │  Puma (port 3000)│
          │  (port 5173)  │  │                  │
          └───────────────┘  └──────┬───────────┘
                                    │
                         ┌──────────▼──────────┐
                         │    PostgreSQL 16     │
                         │   (port 5432)        │
                         └─────────────────────┘
```

**Docker Compose services (development):**
- `db`: PostgreSQL 16 Alpine — persistent volume `recruiting-ai-postgres-data`
- `backend`: Rails 7 API — mounts source code; depends on `db` health check
- `frontend`: Vite dev server — proxies `/api` → `http://backend:3000`

**Environment variables** (set in `.env`; see `.env.example`):

| Variable | Description |
|---|---|
| `POSTGRES_USER` | DB username |
| `POSTGRES_PASSWORD` | DB password |
| `POSTGRES_DB` | DB name |
| `DATABASE_HOST` | DB host (use `db` inside Docker) |
| `SECRET_KEY_BASE` | Rails secret (min 32 chars) |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `VITE_API_URL` | Frontend API base URL |
| `VITE_PROXY_TARGET` | Internal Docker URL for Vite proxy |
