# Recruiting AI — Software Architecture

> **Version:** 1.0 · **Last Updated:** April 2026

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Use-Case Diagram](#2-use-case-diagram)
3. [User Flow Diagrams](#3-user-flow-diagrams)
4. [Entity-Relationship (ER) Diagram](#4-entity-relationship-er-diagram)
5. [Database Schema Reference](#5-database-schema-reference)
6. [Authentication Architecture](#6-authentication-architecture)
7. [RBAC Model](#7-rbac-model)
8. [Backend Layer Breakdown](#8-backend-layer-breakdown)
9. [Frontend Architecture](#9-frontend-architecture)
10. [Data Flow Diagrams](#10-data-flow-diagrams)

---

## 1. Architecture Overview

Recruiting AI follows a **decoupled, API-first architecture** with two independent deployable units:

- **Backend**: Ruby on Rails 7.2 running in API mode (no views, JSON only), served by Puma.
- **Frontend**: React 18 SPA built with Vite, communicating with the backend exclusively over HTTPS REST.

The system is **multi-tenant at the company level** — all data access is scoped to the authenticated user's company.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              INFRASTRUCTURE                                 │
│                                                                             │
│  ┌──────────────────────┐     HTTP/REST JSON     ┌─────────────────────┐   │
│  │    React SPA (Vite)  │ ◄──────────────────── │   Rails 7 API Only  │   │
│  │    Port 5173         │ ──────────────────────►│   Puma  Port 3000   │   │
│  │                      │   Authorization: JWT   │                     │   │
│  │  - Recruiter Portal  │   X-Company-ID: header │  - Controllers      │   │
│  │  - Candidate Portal  │                        │  - Services         │   │
│  │  - Super Admin       │                        │  - Background Jobs  │   │
│  └──────────────────────┘                        │  - Active Storage   │   │
│                                                  └──────────┬──────────┘   │
│                                                             │               │
│                                               ┌────────────▼────────────┐  │
│                                               │    PostgreSQL 16         │  │
│                                               │    Port 5432             │  │
│                                               │                          │  │
│                                               │  Active Storage blobs    │  │
│                                               │  (resume files, pix)     │  │
│                                               └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Use-Case Diagram

```mermaid
flowchart TD
    SuperAdmin(["👑 Super Admin"])
    Admin(["🏢 Admin / Company Owner"])
    Recruiter(["🔍 Recruiter"])
    HiringMgr(["📋 Hiring Manager"])
    Interviewer(["🎤 Interviewer"])
    Candidate(["👤 External Candidate"])
    PublicUser(["🌐 Anonymous User"])

    PublicUser -->|Browse job board| PublicJobBoard["Public Job Board"]
    PublicUser -->|Sign up| CandidateSignup["Candidate Signup"]

    Candidate -->|Login| CandidateLogin["Candidate Login"]
    Candidate -->|Complete wizard| Onboarding["4-Step Onboarding"]
    Candidate -->|View/Apply jobs| CandidateJobBoard["Candidate Job Board"]
    Candidate -->|Track applications| ApplicationDashboard["Application Dashboard"]
    Candidate -->|Manage profile| CandidateProfile["Candidate Profile"]
    Candidate -->|Upload resume/avatar| FileUpload["File Upload (Active Storage)"]

    Admin -->|Register company| CompanySignup["Company Signup (Pending)"]
    Admin -->|Login| RecruiterLogin["Recruiter Login"]
    Admin -->|Manage company| ManageCompany["Manage Company"]
    Admin -->|Invite users| InviteUsers["Manage Company Users"]

    Recruiter -->|Login| RecruiterLogin
    Recruiter -->|Post jobs| JobsCRUD["Jobs CRUD"]
    Recruiter -->|Manage candidates| CandidatesCRUD["Candidates CRUD"]
    Recruiter -->|Manage applications| ApplicationsCRUD["Applications CRUD"]
    Recruiter -->|Schedule interviews| InterviewsCRUD["Interviews CRUD"]
    Recruiter -->|Parse resume / AI score| ResumeAI["AI Resume Scoring"]
    Recruiter -->|View top candidates| TopCandidates["Top Candidates (AI Ranked)"]

    HiringMgr -->|Login| RecruiterLogin
    HiringMgr -->|View jobs, candidates, apps| ViewPipeline["View Pipeline"]
    HiringMgr -->|View dashboard| Dashboard["Dashboard & Reports"]

    Interviewer -->|Login| RecruiterLogin
    Interviewer -->|View assigned interviews| ViewInterviews["View My Interviews"]
    Interviewer -->|Submit feedback| SubmitFeedback["Submit Feedback"]

    SuperAdmin -->|Login| RecruiterLogin
    SuperAdmin -->|Approve / Reject companies| ManageCompanies["Approve / Reject Tenants"]
    SuperAdmin -->|View all users| AllUsers["All Users"]
    SuperAdmin -->|View platform analytics| Analytics["Platform Analytics"]
```

---

## 3. User Flow Diagrams

### 3.1 Recruiter / Company Onboarding Flow

```mermaid
flowchart TD
    A([Start]) --> B[Visit /register]
    B --> C[Fill company + admin user form]
    C --> D{POST /signup}
    D -- Validation fails --> E[Show errors → retry]
    D -- Success --> F[Company created as 'pending'\nAdmin user created\nJWT issued]
    F --> G[Redirect → /pending-approval]
    G --> H{Super Admin reviews}
    H -- Rejected --> I[Status = 'rejected'\nAccess blocked]
    H -- Approved --> J[Status = 'active'\nAccess granted]
    J --> K[Admin lands on /dashboard]
```

### 3.2 Recruiter Authentication & Access Flow

```mermaid
flowchart TD
    A([Login Request]) --> B{POST /login}
    B -- Invalid creds --> C[401 Unauthorized]
    B -- Valid creds --> D[JWT issued with user_id]
    D --> E{Company status?}
    E -- pending/rejected --> F[Only /profile and /company/status allowed\nAll others → 403 Forbidden]
    E -- active --> G[Full access based on role]
    G --> H{Role check on each request}
    H -- Forbidden --> I[403]
    H -- Allowed --> J[200 Response]
```

### 3.3 Candidate Self-Registration & Onboarding Flow

```mermaid
flowchart TD
    A([Candidate visits site]) --> B[Browse public job board\n/candidate/jobs]
    B --> C{Has account?}
    C -- No --> D[POST /candidate/signup\nname, email, phone, password]
    C -- Yes --> E[POST /candidate/login]
    D -- Success --> F[JWT issued with candidate_id\ncurrent_step=1, onboarding_completed=false]
    E --> F
    F --> G{onboarding_completed?}
    G -- No --> H[Redirect → /candidate/:id/onboarding]
    H --> I[Step 1: Basic Info\nname, phone, location]
    I --> J[Step 2: Resume Upload\nAI skill extraction]
    J --> K[Step 3: Professional Links\nLinkedIn, GitHub, portfolio]
    K --> L[Step 4: Preferences\nrole, location, salary, skills]
    L --> M[onboarding_completed=true\nProfile completion computed]
    G -- Yes --> N[/candidate/:id/dashboard]
    M --> N
    N --> O[Apply to jobs, track applications]
```

### 3.4 Application Submission & AI Scoring Flow

```mermaid
flowchart TD
    A([Candidate submits application]) --> B{POST /candidate/:id/applications}
    B --> C[Application created\nstatus='applied'\napplied_at=now]
    C --> D[ApplicationProcessingJob.perform_later]
    D -- Async --> E[Fetch resume_url/resume_text]
    E --> F[ResumeParserService.extract_text]
    F --> G[ResumeParserService.extract_skills]
    G --> H[candidate.update_columns\nresume_text, skills]
    H --> I[ResumeParserService.compute_match_score\noverlap of skills vs job description keywords]
    I --> J[application.update_columns\nai_score, parsed_skills]
    J --> K([Done — recruiter sees score])
```

### 3.5 Interview & Feedback Flow

```mermaid
flowchart TD
    A([Recruiter]) --> B[POST /interviews\napplication_id, round_type, interviewer_id, scheduled_at, meeting_link]
    B --> C[Interview created\nstatus='scheduled']
    C --> D[Interviewer notified / sees interview in dashboard]
    D --> E[Interview conducted]
    E --> F[PATCH /interviews/:id\nstatus='completed']
    F --> G[POST /feedbacks\ninterview_id, rating, strengths, weaknesses, recommendation]
    G --> H[Feedback record stored]
    H --> I[Hiring pipeline updated]
```

---

## 4. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    COMPANIES {
        bigint id PK
        string name
        string domain
        string company_size
        string industry
        string address_line1
        string address_line2
        string city
        string state
        string country
        string postal_code
        string contact_email
        string contact_phone
        boolean active
        string status
        bigint admin_user_id FK
        datetime created_at
        datetime updated_at
    }

    USERS {
        bigint id PK
        string email
        string password_digest
        string name
        bigint company_id FK
        datetime created_at
        datetime updated_at
    }

    ROLES {
        bigint id PK
        string name
        datetime created_at
        datetime updated_at
    }

    MEMBERSHIPS {
        bigint id PK
        bigint user_id FK
        bigint role_id FK
        datetime created_at
        datetime updated_at
    }

    JOBS {
        bigint id PK
        string title
        text description
        string status
        string department
        string location
        string experience_level
        string[] required_skills
        bigint company_id FK
        bigint created_by_id FK
        datetime created_at
        datetime updated_at
    }

    CANDIDATES {
        bigint id PK
        string name
        string email
        string phone
        string password_digest
        string location
        string resume_url
        string linkedin_url
        string github_url
        string portfolio_url
        string status
        text resume_text
        string[] skills
        decimal ai_match_score
        text summary
        jsonb resume_data
        jsonb experience
        jsonb preferences
        integer current_step
        boolean onboarding_completed
        integer profile_completion
        decimal profile_strength_score
        bigint company_id FK
        datetime created_at
        datetime updated_at
    }

    APPLICATIONS {
        bigint id PK
        bigint job_id FK
        bigint candidate_id FK
        bigint user_id FK
        string status
        datetime applied_at
        string resume_url
        text cover_note
        decimal ai_score
        string[] parsed_skills
        datetime created_at
        datetime updated_at
    }

    INTERVIEWS {
        bigint id PK
        bigint application_id FK
        string round_type
        bigint interviewer_id FK
        datetime scheduled_at
        string status
        string meeting_link
        datetime created_at
        datetime updated_at
    }

    FEEDBACKS {
        bigint id PK
        bigint interview_id FK
        integer rating
        text strengths
        text weaknesses
        string recommendation
        datetime created_at
        datetime updated_at
    }

    ACTIVE_STORAGE_BLOBS {
        bigint id PK
        string key
        string filename
        string content_type
        text metadata
        string service_name
        bigint byte_size
        string checksum
        datetime created_at
    }

    ACTIVE_STORAGE_ATTACHMENTS {
        bigint id PK
        string name
        string record_type
        bigint record_id
        bigint blob_id FK
        datetime created_at
    }

    COMPANIES ||--o{ USERS : "employs"
    COMPANIES ||--o| USERS : "admin_user"
    COMPANIES ||--o{ JOBS : "posts"
    COMPANIES ||--o{ CANDIDATES : "manages (internal)"

    USERS ||--o{ MEMBERSHIPS : "has"
    ROLES ||--o{ MEMBERSHIPS : "assigned via"
    USERS ||--o{ JOBS : "created_by"
    USERS ||--o{ APPLICATIONS : "created_by"
    USERS ||--o{ INTERVIEWS : "conducts (interviewer)"

    JOBS ||--o{ APPLICATIONS : "receives"
    CANDIDATES ||--o{ APPLICATIONS : "submits"
    APPLICATIONS ||--o{ INTERVIEWS : "has"
    INTERVIEWS ||--o| FEEDBACKS : "receives"

    CANDIDATES ||--o{ ACTIVE_STORAGE_ATTACHMENTS : "profile_picture / resume_file"
    ACTIVE_STORAGE_ATTACHMENTS }o--|| ACTIVE_STORAGE_BLOBS : "references"
```

---

## 5. Database Schema Reference

### 5.1 `companies`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | Auto-increment |
| `name` | string NOT NULL | Company display name |
| `domain` | string UNIQUE | e.g. `acme.com` |
| `company_size` | string | e.g. `1-50`, `51-200` |
| `industry` | string | e.g. `Technology` |
| `address_line1/2` | string | Physical address |
| `city, state, country, postal_code` | string | Address components |
| `contact_email, contact_phone` | string | Primary contact |
| `status` | string DEFAULT `'active'` | `pending`, `active`, `rejected` |
| `active` | boolean DEFAULT `true` NOT NULL | Derived from status |
| `admin_user_id` | bigint FK → users | Company owner |

**Indexes:** `active`, `status`, `domain` (unique), `admin_user_id`

---

### 5.2 `users`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `email` | string NOT NULL UNIQUE | |
| `password_digest` | string NOT NULL | BCrypt hash |
| `name` | string | |
| `company_id` | bigint FK → companies | Tenant membership |

**Indexes:** `email` (unique), `company_id`

---

### 5.3 `roles` & `memberships`

`roles`: id, name (unique). Seeded values: `Super Admin`, `Admin`, `Recruiter`, `Hiring Manager`, `Interviewer`.

`memberships`: user_id + role_id (unique composite). Bridges Users ↔ Roles.

---

### 5.4 `jobs`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `title` | string NOT NULL | |
| `description` | text NOT NULL | |
| `status` | string DEFAULT `'draft'` | `draft`, `published`, `closed` |
| `department` | string | |
| `location` | string | |
| `experience_level` | string | `entry`, `mid`, `senior` |
| `required_skills` | string[] DEFAULT `[]` | PostgreSQL array |
| `company_id` | bigint FK → companies NOT NULL | |
| `created_by_id` | bigint FK → users | Creating recruiter |

**Indexes:** `company_id`, `created_by_id`

---

### 5.5 `candidates`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `name` | string NOT NULL | |
| `email` | string NOT NULL | Unique when `company_id IS NULL` |
| `phone` | string | |
| `password_digest` | string | External candidates only |
| `location` | string | |
| `resume_url` | string | External URL |
| `linkedin_url, github_url, portfolio_url` | string | |
| `status` | string DEFAULT `'new'` | `new`, `screening`, `interview`, `offer`, `hired`, `rejected` |
| `resume_text` | text | Extracted resume body |
| `skills` | string[] DEFAULT `[]` | Parsed/user-supplied |
| `ai_match_score` | decimal(5,2) | Last computed match score |
| `summary` | text | Professional summary |
| `resume_data` | jsonb DEFAULT `{}` | Parsed resume metadata |
| `experience` | jsonb DEFAULT `[]` | Work experience array |
| `preferences` | jsonb DEFAULT `{}` | preferred_role, location, salary range |
| `current_step` | integer DEFAULT `1` | Onboarding step (1–4) |
| `onboarding_completed` | boolean DEFAULT `false` | Wizard completion flag |
| `profile_completion` | integer DEFAULT `0` | 0–100 percentage |
| `profile_strength_score` | decimal(5,2) DEFAULT `0.0` | Weighted quality score |
| `company_id` | bigint FK → companies | NULL for external candidates |

**Indexes:** `company_id + email`, `company_id`, `email` (partial unique when company_id IS NULL), `onboarding_completed`

---

### 5.6 `applications`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `job_id` | bigint FK NOT NULL | |
| `candidate_id` | bigint FK NOT NULL | |
| `user_id` | bigint FK | Recruiter who created (NULL for self-applied) |
| `status` | string DEFAULT `'applied'` | Pipeline status |
| `applied_at` | datetime NOT NULL | |
| `resume_url` | string | Snapshot at application time |
| `cover_note` | text | |
| `ai_score` | decimal(5,2) | Resume–JD match |
| `parsed_skills` | string[] DEFAULT `[]` | Skills at application time |

**Unique index:** `(job_id, candidate_id)` — one application per job per candidate

---

### 5.7 `interviews`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `application_id` | bigint FK NOT NULL | |
| `round_type` | string NOT NULL | `phone`, `screening`, `technical`, `behavioral`, `hr`, `final` |
| `interviewer_id` | bigint FK → users | |
| `scheduled_at` | datetime NOT NULL | |
| `status` | string DEFAULT `'scheduled'` | `scheduled`, `completed`, `cancelled` |
| `meeting_link` | string | Zoom/Meet URL |

---

### 5.8 `feedbacks`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint PK | |
| `interview_id` | bigint FK NOT NULL | |
| `rating` | integer NOT NULL | 1–5 |
| `strengths` | text | |
| `weaknesses` | text | |
| `recommendation` | string NOT NULL | `strong_hire`, `hire`, `no_hire`, `strong_no_hire` |

---

### 5.9 Active Storage Tables

`active_storage_blobs` — stores file metadata (key, filename, content_type, byte_size, checksum, service_name).

`active_storage_attachments` — polymorphic join: `(record_type, record_id, name)` → blob. For `Candidate`, two attachment names are used: `profile_picture` and `resume_file`.

`active_storage_variant_records` — image variant cache (not currently used since image processing gem is not enabled).

---

## 6. Authentication Architecture

### 6.1 Dual JWT System

The application maintains **two separate authentication namespaces** distinguished by the JWT payload key:

| Token Type | Payload Key | Issued By | Used By |
|---|---|---|---|
| Recruiter token | `{ user_id: ... }` | `POST /login` | All `/` prefixed recruiter routes |
| Candidate token | `{ candidate_id: ... }` | `POST /candidate/login` or `POST /candidate/signup` | All `/candidate/:id/...` routes |

Both token types:
- Are signed with `Rails.application.secret_key_base` using HS256.
- Expire in 24 hours.
- Are passed via `Authorization: Bearer <token>` header.

### 6.2 Recruiter Auth Flow

```mermaid
sequenceDiagram
    participant C as Frontend
    participant A as Authenticatable
    participant J as JwtService
    participant DB as PostgreSQL

    C->>+A: Request + Authorization: Bearer <token>
    A->>+J: decode(token)
    J-->>-A: payload (user_id) or nil
    A->>+DB: User.find_by(id: payload[:user_id])
    DB-->>-A: user record or nil
    A->>DB: Resolve company from X-Company-ID header or user.company
    DB-->>A: company record
    A->>A: current_user_can_access_company?(company)
    alt company status pending/rejected
        A-->>C: 403 Forbidden (only /profile and /company/status allowed)
    else authenticated
        A-->>-C: Proceed to controller action
    end
```

### 6.3 Candidate Auth Flow

```mermaid
sequenceDiagram
    participant C as Frontend
    participant CA as CandidateAuthenticatable
    participant J as JwtService
    participant DB as PostgreSQL

    C->>+CA: Request + Authorization: Bearer <token>
    CA->>+J: decode(token)
    J-->>-CA: payload (candidate_id) or nil
    CA->>+DB: Candidate.find_by(id: payload[:candidate_id])
    DB-->>-CA: candidate record or nil
    alt not found
        CA-->>C: 401 Unauthorized
    else authenticated
        CA-->>-C: current_candidate set → proceed
    end
```

---

## 7. RBAC Model

### 7.1 Roles

| Role | Description |
|---|---|
| `Super Admin` | Platform-level access; not tied to any company |
| `Admin` | Full company-level access; company owner |
| `Recruiter` | Can manage jobs, candidates, applications, interviews |
| `Hiring Manager` | Read access to pipeline; can update applications and submit feedback |
| `Interviewer` | Can only view interviews assigned to them and submit feedback |

### 7.2 Permission Matrix

| Resource / Action | Super Admin | Admin | Recruiter | Hiring Manager | Interviewer |
|---|:---:|:---:|:---:|:---:|:---:|
| Manage companies | ✅ | Own only | ❌ | ❌ | ❌ |
| Manage users | ✅ | ✅ | ✅ | ❌ | ❌ |
| View jobs | ✅ | ✅ | ✅ | ✅ | ❌ |
| Manage jobs (CRUD) | ✅ | ✅ | ✅ | ❌ | ❌ |
| View candidates | ✅ | ✅ | ✅ | ✅ | ❌ |
| Manage candidates | ✅ | ✅ | ✅ | ❌ | ❌ |
| View applications | ✅ | ✅ | ✅ | ✅ | ❌ |
| Manage applications | ✅ | ✅ | ✅ | ❌ | ❌ |
| Update application status | ✅ | ✅ | ✅ | ✅ | ❌ |
| View interviews | ✅ | ✅ | ✅ | ✅ | Own only |
| Manage interviews (CRUD) | ✅ | ✅ | ✅ | ❌ | ❌ |
| Manage feedback | ✅ | ✅ | ✅ | ✅ | Own interviews |
| View dashboard | ✅ | ✅ | ✅ | ✅ | ❌ |
| Platform analytics | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 8. Backend Layer Breakdown

### 8.1 Layer Diagram

```
HTTP Request
     │
     ▼
┌─────────────────────────────────────────┐
│          Rails Router (routes.rb)        │
│  Matches path + verb → controller#action│
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│         Concerns (before_action)        │
│                                         │
│  Authenticatable         ◄── JWT decode │
│  CandidateAuthenticatable◄── JWT decode │
│  CompanyScope            ◄── Tenant ctx │
│  Authorizable            ◄── Role gates │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│              Controllers                │
│                                         │
│  Strong params → Model operations →    │
│  Render JSON response                  │
└───────┬──────────────────────┬──────────┘
        │                      │
        ▼                      ▼
┌──────────────┐    ┌───────────────────────┐
│   Services   │    │   Background Jobs      │
│              │    │                        │
│ JwtService   │    │ ApplicationProcessing  │
│ ResumeParser │    │ Job (Active Job)        │
└──────┬───────┘    └───────────┬────────────┘
       │                        │
       ▼                        ▼
┌─────────────────────────────────────────┐
│            Active Record Models         │
│  User, Company, Job, Candidate,         │
│  Application, Interview, Feedback,      │
│  Role, Membership                       │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│             PostgreSQL 16               │
│  + Active Storage (local disk / cloud)  │
└─────────────────────────────────────────┘
```

### 8.2 Controller Hierarchy

```
ApplicationController (base — no auth)
├── AuthController                 (POST /signup, /login)
├── CandidateAuthController        (POST /candidate/signup, /login)
├── ProfilesController             + Authenticatable
├── CompaniesController            + Authenticatable + CompanyScope + Authorizable
├── CompanyUsersController         + Authenticatable + CompanyScope + Authorizable
├── JobsController                 + Authenticatable + CompanyScope + Authorizable
├── CandidatesController           + Authenticatable + CompanyScope + Authorizable
├── ApplicationsController         + Authenticatable + CompanyScope + Authorizable
├── InterviewsController           + Authenticatable + CompanyScope + Authorizable
├── FeedbacksController            + Authenticatable + CompanyScope + Authorizable
├── DashboardController            + Authenticatable + CompanyScope + Authorizable
├── JobCandidatesController        + Authenticatable + CompanyScope + Authorizable
├── CandidateOnboardingController  + CandidateAuthenticatable
├── CandidateProfilesController    + CandidateAuthenticatable
├── CandidateJobsController        + CandidateAuthenticatable
├── CandidateApplicationsController + CandidateAuthenticatable
├── Public::JobsController         (no auth)
├── ApiDocsController              (no auth)
└── SuperAdmin::
    ├── BaseController             + Authenticatable + require_super_admin!
    ├── CompaniesController        < BaseController
    ├── UsersController            < BaseController
    └── AnalyticsController        < BaseController
```

---

## 9. Frontend Architecture

### 9.1 Context Providers

```
<BrowserRouter>
  <AuthProvider>                    ← recruiter JWT + user state
    <CandidateAuthProvider>         ← candidate JWT + candidate state
      <OnboardingProvider>          ← onboarding step state (wizard routes only)
        <Routes>
          ...pages...
        </Routes>
      </OnboardingProvider>
    </CandidateAuthProvider>
  </AuthProvider>
</BrowserRouter>
```

### 9.2 Route Guard Hierarchy

```
ProtectedRoute              → validates recruiter JWT
  PendingCompanyRoute       → allows only /pending-approval if company pending
    RoleProtectedRoute      → checks user roles vs allowed roles for the page
      <Page Component>

CandidateProtectedRoute     → validates candidate JWT
  OnboardingGuard           → redirects to /onboarding if not completed
    CandidateLayout
      <Candidate Page>

SuperAdminRoute             → validates super_admin role
  SuperAdminLayout
    <Super Admin Page>
```

### 9.3 Route Map Summary

```
/                           → ProductLanding (if not logged in) or redirect
/login/internal             → Login (recruiter)
/register                   → Register (company signup)
/pending-approval           → PendingApproval
/dashboard                  → Dashboard
/jobs                       → Jobs
/candidates                 → Candidates
/applications               → Applications
/interviews                 → Interviews
/feedback                   → Feedback
/reports                    → Reports
/settings                   → Settings
/settings/profile           → Profile
/companies                  → Companies (Admin/SuperAdmin)
/users                      → Users (Admin)

/candidate/jobs             → JobBoard (public)
/candidate/jobs/:id         → JobDetails (public)
/candidate/login            → CandidateLogin
/candidate/signup           → CandidateSignup
/candidate/:id/onboarding   → CandidateOnboarding (wizard)
/candidate/:id/dashboard    → CandidateDashboard
/candidate/:id/profile      → CandidateProfile
/candidate/:id/apply/:jobId → ApplyJob
/candidate/:id/applications/:id → ApplicationStatus

/super-admin/companies      → SuperAdminCompanies
/super-admin/users          → SuperAdminUsers
/super-admin/analytics      → SuperAdminAnalytics
```

---

## 10. Data Flow Diagrams

### 10.1 Resume Upload & AI Skill Extraction

```mermaid
sequenceDiagram
    participant UI as Candidate UI
    participant API as Rails API
    participant AS as Active Storage
    participant RPS as ResumeParserService
    participant DB as PostgreSQL

    UI->>API: POST /candidate/:id/upload_resume\n(multipart file)
    API->>AS: candidate.resume_file.attach(file)
    AS->>DB: Save blob + attachment records
    API->>RPS: extract_skills(file.read)
    RPS-->>API: skills[]
    API->>DB: candidate.update!(resume_text, skills)
    API->>DB: compute_profile_completion!
    API-->>UI: { url, skills }
```

### 10.2 Onboarding Step Save (Step 2 with AI)

```mermaid
sequenceDiagram
    participant UI as Candidate UI
    participant OC as OnboardingController
    participant RPS as ResumeParserService
    participant DB as PostgreSQL

    UI->>OC: POST /candidate/:id/onboarding/step\n{ step: 2, candidate: { resume_url, skills } }
    OC->>OC: step_params_for(2)
    OC->>RPS: extract_text(resume_url or resume_text)
    RPS-->>OC: raw_text
    OC->>RPS: extract_skills(raw_text)
    RPS-->>OC: extracted_skills[]
    OC->>OC: merge(manual_skills + extracted_skills).uniq.first(40)
    OC->>DB: candidate.update(attrs + next_step)
    DB-->>OC: success
    OC->>DB: compute_profile_completion!
    OC-->>UI: onboarding_json(candidate)
```

### 10.3 Top Candidates Retrieval

```mermaid
sequenceDiagram
    participant UI as Recruiter UI
    participant JCC as JobCandidatesController
    participant RPS as ResumeParserService
    participant DB as PostgreSQL

    UI->>JCC: GET /jobs/:id/top_candidates
    JCC->>DB: job.applications.pluck(:candidate_id)
    DB-->>JCC: candidate_ids[]
    JCC->>DB: Candidate.where(id:).with_resume_parsed.by_ai_score
    DB-->>JCC: candidates[]
    loop for each candidate without cached score
        JCC->>RPS: compute_match_score(candidate, job)
        RPS-->>JCC: score
        JCC->>DB: candidate.update_column(:ai_match_score, score)
    end
    JCC-->>UI: { job_id, candidates: [...sorted by ai_score desc] }
```
