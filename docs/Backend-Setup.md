# Recruiting AI — Backend Setup & API Reference

> **Stack:** Ruby on Rails 7.2 · PostgreSQL 16 · Puma · Active Storage · JWT

---

## Table of Contents

1. [Project Setup](#1-project-setup)
2. [Environment Configuration](#2-environment-configuration)
3. [Architecture Patterns](#3-architecture-patterns)
4. [Authentication & Authorization Logic](#4-authentication--authorization-logic)
5. [Services](#5-services)
6. [Background Jobs](#6-background-jobs)
7. [Models & Business Logic](#7-models--business-logic)
8. [API Endpoints — Full Reference](#8-api-endpoints--full-reference)
9. [Error Handling](#9-error-handling)
10. [File Storage (Active Storage)](#10-file-storage-active-storage)
11. [Seeding & Development Data](#11-seeding--development-data)

---

## 1. Project Setup

### 1.1 Prerequisites

- Ruby (see `.ruby-version` for exact version)
- PostgreSQL 16
- Bundler (`gem install bundler`)
- Docker + Docker Compose (recommended for development)

### 1.2 Local Setup (Native)

```bash
# 1. Install dependencies
cd recruiting-ai-backend
bundle install

# 2. Set up environment (copy and fill in values)
cp ../.env.example .env

# 3. Create and migrate the database
bin/rails db:create db:migrate

# 4. Seed development data
bin/rails db:seed

# 5. Start the server
bin/rails server -p 3000
```

### 1.3 Docker Compose Setup (Recommended)

From the project root:

```bash
# Copy and configure environment
cp .env.example .env

# Build and start all services (db + backend + frontend)
docker compose up --build

# In a separate terminal, run migrations + seed
docker compose exec backend bin/rails db:migrate db:seed
```

**Service URLs:**
- Backend API: `http://localhost:3000`
- Frontend: `http://localhost:5173`
- API Docs (Swagger): `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/up`

---

## 2. Environment Configuration

### 2.1 `config/database.yml`

```yaml
default: &default
  adapter: postgresql
  encoding: unicode
  pool: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  username: <%= ENV.fetch("POSTGRES_USER", "postgres") %>
  password: <%= ENV.fetch("POSTGRES_PASSWORD", "postgres") %>
  host: <%= ENV.fetch("DATABASE_HOST", "localhost") %>
  port: 5432

development:
  <<: *default
  database: <%= ENV.fetch("POSTGRES_DB", "recruiting_ai_development") %>

test:
  <<: *default
  database: <%= ENV.fetch("POSTGRES_TEST_DB", "recruiting_ai_test") %>

production:
  <<: *default
  database: recruiting_ai_production
  username: recruiting_ai
  password: <%= ENV["RECRUITING_AI_DATABASE_PASSWORD"] %>
```

### 2.2 Required Environment Variables

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_USER` | `postgres` | Database username |
| `POSTGRES_PASSWORD` | `postgres` | Database password |
| `POSTGRES_DB` | `recruiting_ai_development` | Development database name |
| `DATABASE_HOST` | `localhost` | DB host (`db` inside Docker) |
| `SECRET_KEY_BASE` | — | Rails secret key (≥ 32 chars) |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Comma-separated allowed CORS origins |
| `RAILS_MAX_THREADS` | `5` | Puma thread count = DB pool size |

### 2.3 `config/storage.yml`

Active Storage is configured with:
- `local` service for development (stores files under `storage/`)
- `test` service for test environment

Production should configure cloud storage (S3, GCS, etc.) in `storage.yml` and update `config/environments/production.rb`.

---

## 3. Architecture Patterns

### 3.1 API-Only Rails

The application is initialised with `config.api_only = true`. There are no views or HTML templates. All responses are JSON.

### 3.2 Concerns-Based Middleware

Instead of a class-based middleware stack, authentication and authorisation are implemented as Rails **Concerns** included in controllers via `before_action`. This keeps controllers focused on resource logic.

| Concern | File | Purpose |
|---|---|---|
| `Authenticatable` | `concerns/authenticatable.rb` | Validates recruiter JWT; resolves `current_user` and company context |
| `CandidateAuthenticatable` | `concerns/candidate_authenticatable.rb` | Validates candidate JWT; resolves `current_candidate` |
| `CompanyScope` | `concerns/company_scope.rb` | Resolves `current_company` from `X-Company-ID` header or user association |
| `Authorizable` | `concerns/authorizable.rb` | Role-based gate methods (`require_can_manage_jobs!`, etc.) |

### 3.3 Company-Scoped Queries

Every recruiter-facing controller includes `CompanyScope`. All queries are filtered to the company of the authenticated user. No data from other companies can leak.

```ruby
# Example — JobsController
def index
  jobs = current_company.jobs  # scoped to company
  jobs = jobs.where(status: params[:status]) if params[:status].present?
  render json: jobs
end
```

### 3.4 Strong Parameters

Every controller action that accepts user input uses explicit `permit()` lists. This prevents mass-assignment vulnerabilities.

---

## 4. Authentication & Authorization Logic

### 4.1 `JwtService`

**File:** `app/services/jwt_service.rb`

```ruby
class JwtService
  DEFAULT_EXPIRATION = 24.hours.from_now

  # Encode a payload into a signed JWT
  def self.encode(payload, exp: DEFAULT_EXPIRATION)
    payload = payload.dup
    payload[:exp] = exp.to_i
    JWT.encode(payload, secret)          # HS256 signing
  end

  # Decode and validate a JWT; returns nil on failure
  def self.decode(token)
    body = JWT.decode(token, secret).first
    ActiveSupport::HashWithIndifferentAccess.new(body)
  rescue JWT::DecodeError, JWT::ExpiredSignature
    nil
  end

  private

  def self.secret
    Rails.application.secret_key_base   # from SECRET_KEY_BASE env var
  end
end
```

**Token lifetimes:** 24 hours (issued at login; not refreshed).

### 4.2 `Authenticatable` Concern

**File:** `app/controllers/concerns/authenticatable.rb`

**Logic flow:**
1. Extract token from `Authorization: Bearer <token>` header.
2. Decode JWT; look up `User` by `payload[:user_id]`.
3. Resolve company context:
   - Use `X-Company-ID` header if provided.
   - Otherwise, use admin's `admin_user_id` company or user's `company_id`.
4. Verify user has access to the resolved company.
5. If company status is `pending` or `rejected`, restrict to `/profile` and `/company/status` only.

```ruby
# Headers required by frontend
Authorization: Bearer <recruiter_jwt>
X-Company-ID: <company_id>   # optional — for multi-company admins
```

### 4.3 `CandidateAuthenticatable` Concern

**File:** `app/controllers/concerns/candidate_authenticatable.rb`

Simpler than `Authenticatable` — just validates that `payload[:candidate_id]` resolves to an existing `Candidate` record.

```ruby
def authenticate_candidate_request
  token = request.headers["Authorization"]&.split(" ")&.last
  payload = JwtService.decode(token)
  if payload && payload[:candidate_id]
    @current_candidate = Candidate.find_by(id: payload[:candidate_id])
  end
  render json: { error: "Unauthorized" }, status: :unauthorized unless @current_candidate
end
```

### 4.4 `Authorizable` Concern — Permission Gates

**File:** `app/controllers/concerns/authorizable.rb`

Each method renders `403 Forbidden` if the current user doesn't have the required role:

| Method | Allowed Roles |
|---|---|
| `require_super_admin!` | Super Admin |
| `require_admin!` | Super Admin, Admin |
| `require_can_manage_jobs!` | Super Admin, Admin, Recruiter |
| `require_can_view_jobs!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_can_manage_candidates!` | Super Admin, Admin, Recruiter |
| `require_can_view_candidates!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_can_manage_applications!` | Super Admin, Admin, Recruiter |
| `require_can_update_application!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_can_view_applications!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_can_manage_interviews!` | Super Admin, Admin, Recruiter |
| `require_can_view_interviews!` | Super Admin, Admin, Recruiter, Hiring Manager, Interviewer |
| `require_can_manage_feedback!` | Super Admin, Admin, Recruiter, Hiring Manager, Interviewer |
| `require_can_view_dashboard!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_can_manage_company_users!` | Super Admin, Admin, Recruiter |
| `require_can_update_company!` | Super Admin, Admin |
| `require_can_create_company!` | Super Admin, Admin |
| `require_can_view_companies!` | Super Admin, Admin, Recruiter, Hiring Manager |
| `require_interviewer_assigned_to!(interview)` | Interviewer must be assigned; Admin/Recruiter/Hiring Manager bypass |

---

## 5. Services

### 5.1 `ResumeParserService`

**File:** `app/services/resume_parser_service.rb`

A stateless service class with three class methods:

#### `extract_text(resume_url_or_text)`

```ruby
def extract_text(resume_url_or_text)
  # If input length > 100 chars, treat as inline text (not a URL)
  return resume_url_or_text if resume_url_or_text.to_s.length > 100
  # In production: fetch URL and extract PDF/text via external API
  resume_url_or_text.to_s
end
```

**Current behaviour:** returns input verbatim if ≥ 100 characters, otherwise treats as inline text.
**Production path:** Should integrate a PDF extraction library (e.g., `pdf-reader`, `poppler`) or external OCR/parse API.

#### `extract_skills(text)`

```ruby
def extract_skills(text)
  return [] if text.blank?
  words = text.downcase.scan(/\b[a-z]{3,}\b/)

  noise_words = %w[
    http https www com net org email mailto phone tel
    google drive document file view edit pdf doc docx url
  ].to_set

  filtered_words = words.reject { |w| noise_words.include?(w) }
  filtered_words.uniq.first(30)
end
```

- Tokenises the resume text into ≥3-character lowercase words.
- Removes web/noise tokens.
- Returns up to 30 unique tokens.

**Production path:** Replace with NLP-based extraction (spaCy, OpenAI embedding, etc.).

#### `compute_match_score(candidate, job)`

```ruby
def compute_match_score(candidate, job)
  return nil unless candidate.resume_text.present? && job.description.present?
  job_words = job.description.downcase.scan(/\b[a-z]{3,}\b/).uniq
  candidate_skills = (candidate.skills || []).map(&:downcase)
  return 0.0 if job_words.empty?
  overlap = (job_words & candidate_skills).size.to_f
  ((overlap / job_words.size) * 100).round(2)
end
```

- Computes keyword overlap between the job description and candidate skills.
- Returns a percentage score (0.0 – 100.0).
- Score is stored as `ai_score` on the `Application` and `ai_match_score` on the `Candidate`.

---

## 6. Background Jobs

### 6.1 `ApplicationProcessingJob`

**File:** `app/jobs/application_processing_job.rb`

**Queue:** `:default` (Active Job — in-process in development, configure adapter for production)

**Trigger:** `ApplicationProcessingJob.perform_later(application.id)` in `CandidateApplicationsController#create`

```ruby
def perform(application_id)
  application = Application.find_by(id: application_id)
  return unless application

  candidate = application.candidate
  job       = application.job
  resume_input = application.resume_url.presence ||
                 candidate.resume_url.presence   ||
                 candidate.resume_text

  if resume_input.present?
    text   = ResumeParserService.extract_text(resume_input)
    skills = ResumeParserService.extract_skills(text)
    candidate.update_columns(resume_text: text, skills: skills)
    score  = ResumeParserService.compute_match_score(candidate, job)
    application.update_columns(ai_score: score, parsed_skills: skills)
  end
end
```

**What it does:**
1. Fetches the application's resume (from the application itself, candidate's profile, or raw text).
2. Extracts text and skills via `ResumeParserService`.
3. Persists extracted skills back onto the candidate record.
4. Computes and stores the AI match score on the application.

Uses `update_columns` (bypasses validations and callbacks) for performance in the async context.

---

## 7. Models & Business Logic

### 7.1 `Candidate` Model

**File:** `app/models/candidate.rb`

**Key constant:** `ONBOARDING_STEPS = 4`

**Attachments:**
```ruby
has_one_attached :profile_picture
has_one_attached :resume_file
```

**Profile completion scoring — `compute_profile_completion!`:**

| Factor | Weight |
|---|---|
| Name present | +20 |
| Phone present | +10 |
| Location present | +10 |
| Resume URL or text present | +20 |
| Skills present (any) | +15 |
| LinkedIn or GitHub URL present | +10 |
| Preferences present (any) | +15 |
| **Total possible** | **100** |

**Strength score (separate, 0–100):**

| Factor | Weight |
|---|---|
| Resume present | +20 |
| Skills ≥ 3 | +20 |
| LinkedIn URL | +20 |
| GitHub or portfolio URL | +20 |
| Experience array non-empty | +10 |
| Preferences non-empty | +10 |

**Scopes:**
```ruby
scope :external,           -> { where(company_id: nil) }
scope :with_resume_parsed, -> { where.not(resume_text: [nil, ""]) }
scope :by_ai_score,        -> { order(ai_match_score: :desc) }
scope :onboarding_complete, -> { where(onboarding_completed: true) }
scope :onboarding_incomplete, -> { where(onboarding_completed: false) }
```

**Validations:**
- `name`, `email`, `status` — presence
- `email` — format; unique when `company_id IS NULL`
- `password` — presence on create (external candidates only); min 6 chars
- `current_step` — integer in 1..4
- `profile_completion` — integer in 0..100

### 7.2 `User` Model

**File:** `app/models/user.rb`

**Role helpers:**
```ruby
def admin?         = roles.exists?(name: "Admin")
def recruiter?     = roles.exists?(name: "Recruiter")
def interviewer?   = roles.exists?(name: "Interviewer")
def hiring_manager? = roles.exists?(name: "Hiring Manager")
def super_admin?   = roles.exists?(name: "Super Admin")
def role_names     = roles.pluck(:name)
```

**Associations:**
- `belongs_to :company` (optional)
- `has_many :admin_companies` (companies where `admin_user_id = user.id`)
- `has_many :roles through :memberships`
- `has_many :interviews_as_interviewer`

### 7.3 `Job` Model

**Statuses:** `draft`, `published`, `closed`

**Scopes:**
```ruby
scope :active, -> { where(status: "published") }
scope :draft,  -> { where(status: "draft") }
scope :closed, -> { where(status: "closed") }
```

**Validations:** title, description, status, department, location — all presence.

### 7.4 `Application` Model

**Status lifecycle:**
```
applied → screening → shortlisted → interview → under_review → offer → hired / rejected
```

**Unique constraint:** one application per `(job_id, candidate_id)` pair.

### 7.5 `Interview` & `Feedback` Models

**Interview statuses:** `scheduled`, `completed`, `cancelled`

**Feedback recommendation values:** `strong_hire`, `hire`, `no_hire`, `strong_no_hire`

---

## 8. API Endpoints — Full Reference

### Authentication Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-Company-ID: <id>    # optional; used by admins managing multiple companies
```

---

### 8.1 Public Endpoints (No Auth)

#### Health Check
```
GET /up
Response: 200 OK
```

#### API Docs
```
GET /api-docs            → Swagger UI
GET /api-docs/openapi.yaml → OpenAPI YAML spec
```

---

### 8.2 Recruiter Auth

#### `POST /signup`
Register a new company and admin user. Company starts as `pending`.

**Request body:**
```json
{
  "user": {
    "name": "John Doe",
    "email": "john@acme.com",
    "password": "secret123",
    "password_confirmation": "secret123",
    "company_name": "Acme Corp",
    "domain": "acme.com",
    "company_size": "51-200",
    "industry": "Technology",
    "address_line1": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "country": "US",
    "postal_code": "94105",
    "contact_email": "hr@acme.com",
    "contact_phone": "+1-555-1234"
  }
}
```

**Response `201 Created`:**
```json
{
  "user": { "id": 1, "email": "...", "name": "...", "company_id": 1, "roles": ["Admin"], "company_status": "pending" },
  "token": "<jwt>",
  "pending": true,
  "message": "Account Pending Approval"
}
```

---

#### `POST /login`
Authenticate a recruiter/admin user.

**Request body:**
```json
{ "user": { "email": "john@acme.com", "password": "secret123" } }
```

**Response `200 OK`:**
```json
{
  "user": { "id": 1, "email": "...", "name": "...", "company_id": 1, "active_company_id": 1, "roles": ["Admin"], "company_status": "active" },
  "token": "<jwt>"
}
```

**Error responses:**
- `401 Unauthorized` — invalid credentials
- `403 Forbidden` — company status is `rejected`

---

### 8.3 Candidate Auth

#### `POST /candidate/signup`
Register an external candidate.

**Request body:**
```json
{
  "candidate": {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1-555-9876",
    "password": "pass1234",
    "password_confirmation": "pass1234",
    "location": "New York, NY",
    "skills": ["JavaScript", "React"]
  }
}
```

**Response `201 Created`:**
```json
{
  "candidate": { "id": 5, "name": "Jane Smith", "email": "...", "onboarding_completed": false, "current_step": 1, "profile_completion": 0 },
  "token": "<candidate_jwt>"
}
```

---

#### `POST /candidate/login`

**Request body:**
```json
{ "candidate": { "email": "jane@example.com", "password": "pass1234" } }
```

**Response `200 OK`:**
```json
{
  "candidate": { "id": 5, "name": "...", "email": "...", ... },
  "token": "<candidate_jwt>"
}
```

---

### 8.4 Public Job Board (No Auth)

#### `GET /public/jobs`
Lists all published jobs; no authentication required.

**Query params:** _(varies by implementation)_

**Response `200 OK`:** Array of job objects.

#### `GET /public/jobs/:id`
Gets a single published job.

---

### 8.5 Company Management *(Recruiter JWT required)*

#### `GET /company/status`
Returns the current user's company with full details and admin user info.

**Response `200 OK`:**
```json
{
  "company": { "id": 1, "name": "Acme", "status": "active", "active": true, ... },
  "admin_user": { "name": "John Doe", "email": "john@acme.com" }
}
```

---

#### `GET /companies`
- Super Admin: returns all companies.
- Admin: returns companies where `admin_user_id = current_user.id`.
- Others: returns the user's company.

#### `GET /companies/:id`
Returns a single company. Enforces ownership/access.

#### `POST /companies`
Create a new company (Admin/Super Admin only). Sets company as `pending`.

#### `PATCH /companies/:id`
Update company details. Admin/Super Admin only.

---

#### `GET /companies/:company_id/users`
List all users in the company.

#### `POST /companies/:company_id/users`
Add a user to the company with a role.

---

### 8.6 User Profile *(Recruiter JWT required)*

#### `GET /profile`
Returns the current authenticated user's profile.

```json
{ "id": 1, "name": "John Doe", "email": "john@acme.com", "company_id": 1 }
```

#### `PATCH /profile`
Update the current user's profile (name, etc.).

---

### 8.7 Jobs *(Recruiter JWT required)*

#### `GET /jobs`
List all jobs for the current company.

**Query params:**
- `status` — filter by `draft`, `published`, or `closed`

**RBAC:** Admin, Recruiter, Hiring Manager

#### `GET /jobs/:id`
Get a single job. Must belong to current company.

#### `POST /jobs`
Create a new job.

**Request body:**
```json
{
  "job": {
    "title": "Senior Engineer",
    "description": "Build awesome things...",
    "status": "published",
    "department": "Engineering",
    "location": "Remote",
    "experience_level": "senior",
    "required_skills": ["Ruby", "Rails", "PostgreSQL"]
  }
}
```

**RBAC:** Admin, Recruiter only

#### `PATCH /jobs/:id`
Update a job. Same params as create.

**RBAC:** Admin, Recruiter only

#### `DELETE /jobs/:id`
Delete a job. Cascades to applications.

**RBAC:** Admin, Recruiter only

---

#### `GET /jobs/:id/top_candidates`
Returns candidates who applied to this job, sorted by AI match score (descending).

**Response:**
```json
{
  "job_id": 42,
  "candidates": [
    { "id": 7, "name": "...", "skills": ["Ruby"], "ai_match_score": 87.5, ... },
    ...
  ]
}
```

**RBAC:** Admin, Recruiter, Hiring Manager

---

### 8.8 Candidates *(Recruiter JWT required)*

#### `GET /candidates`
List all candidates accessible to the current company (own candidates + external candidates who applied to company jobs).

**Query params:**
- `status` — filter by candidate status

**RBAC:** Admin, Recruiter, Hiring Manager

#### `GET /candidates/:id`
Get a single candidate. Access allowed if candidate belongs to company or has applied to a company job.

#### `POST /candidates`
Create a new internal candidate (with company_id set).

**Request body:**
```json
{
  "candidate": {
    "name": "Alice Brown",
    "email": "alice@example.com",
    "phone": "555-1234",
    "resume_url": "https://example.com/cv.pdf",
    "linkedin_url": "https://linkedin.com/in/alice",
    "status": "new"
  }
}
```

#### `PATCH /candidates/:id`
Update candidate details.

#### `DELETE /candidates/:id`
Delete a candidate and all associated applications.

---

#### `POST /candidates/:id/parse_resume`
Trigger AI resume parsing for a recruiter-managed candidate. Updates `resume_text`, `skills`, and `ai_match_score` inline.

---

### 8.9 Applications *(Recruiter JWT required)*

#### `GET /applications`
List applications for the current company's jobs.

**Query params:**
- `job_id` — filter by job
- `candidate_id` — filter by candidate
- `status` — filter by application status

**RBAC:** Admin, Recruiter, Hiring Manager

#### `GET /applications/:id`
Get a single application.

#### `POST /applications`
Create an application (recruiter-initiated).

**Request body:**
```json
{
  "application": {
    "job_id": 12,
    "candidate_id": 5,
    "status": "applied",
    "resume_url": "https://example.com/cv.pdf",
    "cover_note": "Motivated candidate",
    "ai_score": 78.5,
    "parsed_skills": ["Ruby", "Rails"]
  }
}
```

**RBAC:** Admin, Recruiter only

#### `PATCH /applications/:id`
Update application status or details.

**RBAC:** Admin, Recruiter, Hiring Manager

#### `DELETE /applications/:id`
Delete an application.

**RBAC:** Admin, Recruiter only

---

### 8.10 Interviews *(Recruiter JWT required)*

#### `GET /interviews`
List interviews for the company. Interviewers see only their own assigned interviews.

**Query params:**
- `application_id` — filter by application
- `mine` — if present, return only current user's interviews (for Recruiters/Admins)

**RBAC:** All roles

#### `GET /interviews/:id`
Get a single interview. Interviewers can only access their assigned interview.

#### `POST /interviews`
Schedule a new interview.

**Request body:**
```json
{
  "interview": {
    "application_id": 33,
    "round_type": "technical",
    "interviewer_id": 9,
    "scheduled_at": "2026-05-01T14:00:00Z",
    "status": "scheduled"
  }
}
```

**RBAC:** Admin, Recruiter only

#### `PATCH /interviews/:id`
Update interview details (e.g., to mark as `completed` or `cancelled`).

#### `DELETE /interviews/:id`
Delete an interview.

---

### 8.11 Feedback *(Recruiter JWT required)*

#### `GET /feedback/:interview_id`
List all feedback for a specific interview.

**RBAC:** All roles; Interviewers restricted to their own interviews.

#### `GET /feedbacks/:id`
Get a single feedback record.

#### `POST /feedbacks`
Submit feedback for an interview.

**Request body:**
```json
{
  "feedback": {
    "interview_id": 15,
    "rating": 4,
    "strengths": "Strong problem-solving skills",
    "weaknesses": "Limited deployment experience",
    "recommendation": "hire"
  }
}
```

`recommendation` values: `strong_hire`, `hire`, `no_hire`, `strong_no_hire`

**RBAC:** All roles; Interviewers can only submit feedback for their own interviews.

#### `PATCH /feedbacks/:id`
Update feedback.

#### `DELETE /feedbacks/:id`
Delete feedback.

---

### 8.12 Dashboard *(Recruiter JWT required)*

All dashboard endpoints require Admin, Recruiter, or Hiring Manager role.

#### `GET /dashboard/summary`
Aggregate counts for the current company.

**Response:**
```json
{
  "total_jobs": 15,
  "active_jobs": 8,
  "total_candidates": 52,
  "total_applications": 143
}
```

#### `GET /dashboard/pipeline`
Applications grouped by status.

**Response:**
```json
{
  "pipeline": {
    "applied": 34,
    "screening": 20,
    "shortlisted": 15,
    "interview": 12,
    "offer": 5,
    "hired": 3,
    "rejected": 54
  }
}
```

#### `GET /dashboard/reports`
Hiring funnel metrics.

**Response:**
```json
{
  "total_interviews": 45,
  "completed_interviews": 38,
  "interview_conversion_rate": 84.44,
  "hired_count": 3,
  "hiring_rate": 5.77
}
```

---

### 8.13 Candidate Onboarding *(Candidate JWT required)*

All routes scoped under `/candidate/:candidate_id/`. The `:candidate_id` in the path must match the authenticated candidate's ID.

#### `GET /candidate/:candidate_id/onboarding`
Returns the current onboarding state.

**Response:**
```json
{
  "id": 5,
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": null,
  "location": null,
  "resume_url": null,
  "resume_text": null,
  "summary": null,
  "skills": [],
  "linkedin_url": null,
  "github_url": null,
  "portfolio_url": null,
  "experience": [],
  "preferences": {},
  "resume_data": {},
  "current_step": 1,
  "onboarding_completed": false,
  "profile_completion": 20,
  "profile_strength_score": 0.0,
  "total_steps": 4
}
```

---

#### `PATCH /candidate/:candidate_id/onboarding`
Generic partial update — update any subset of onboarding fields.

**Request body (example):**
```json
{
  "candidate": {
    "name": "Jane Smith",
    "phone": "+1-555-9876",
    "location": "New York, NY"
  }
}
```

---

#### `POST /candidate/:candidate_id/onboarding/step`
Save a specific step of the onboarding wizard. Advances `current_step` forward (never regresses).

**Request body — Step 1 (Basic Info):**
```json
{
  "step": 1,
  "candidate": { "name": "Jane", "phone": "+1-555-9876", "location": "NYC" }
}
```

**Request body — Step 2 (Resume & Skills):**
```json
{
  "step": 2,
  "candidate": {
    "resume_url": "https://example.com/cv.pdf",
    "resume_text": "Experienced engineer with 5 years...",
    "skills": ["Python", "Django"],
    "summary": "Full-stack developer"
  }
}
```
> ℹ️ When a resume URL or text is provided in Step 2, `ResumeParserService` runs automatically to extract additional skills. Manual + parsed skills are merged, de-duplicated, and capped at 40.

**Request body — Step 3 (Professional Links):**
```json
{
  "step": 3,
  "candidate": {
    "linkedin_url": "https://linkedin.com/in/jane",
    "github_url": "https://github.com/jane",
    "portfolio_url": "https://jane.dev"
  }
}
```

**Request body — Step 4 (Preferences):**
```json
{
  "step": 4,
  "candidate": {
    "preferences": {
      "preferred_role": "Backend Engineer",
      "preferred_location": "Remote",
      "salary_min": 90000,
      "salary_max": 130000
    },
    "preferred_skills": ["Go", "Kubernetes"]
  }
}
```

> On Step 4 completion: `onboarding_completed = true`, `current_step = 4`.

---

#### `POST /candidate/:candidate_id/onboarding/skip`
Marks onboarding as completed without filling in steps. Profile completion is still computed.

**Response:**
```json
{ "message": "Onboarding skipped.", "candidate": { ... } }
```

---

### 8.14 Candidate Profile *(Candidate JWT required)*

#### `GET /candidate/:candidate_id/profile`
Returns the full candidate profile including Active Storage file URLs.

**Response includes:**
```json
{
  "candidate": {
    "id": 5,
    "name": "Jane Smith",
    "profile_picture_url": "http://localhost:3000/rails/active_storage/blobs/...",
    "resume_url": "http://localhost:3000/rails/active_storage/blobs/...",
    ...
  }
}
```

#### `PATCH /candidate/:candidate_id/profile`
Update profile fields.

**Request body:**
```json
{
  "candidate": {
    "name": "Jane Smith",
    "phone": "+1-555-9876",
    "location": "NYC",
    "summary": "Experienced developer...",
    "linkedin_url": "https://linkedin.com/in/jane",
    "github_url": "https://github.com/jane",
    "portfolio_url": "https://jane.dev",
    "skills": ["Ruby", "Rails", "React"],
    "experience": [{ "company": "Acme", "role": "Engineer", "years": 3 }],
    "preferences": { "preferred_role": "Senior Engineer" }
  }
}
```

#### `POST /candidate/:candidate_id/upload_resume`
Upload a resume file via multipart form. Triggers AI skill extraction.

**Request:** `Content-Type: multipart/form-data`, field: `resume_file`

**Response:**
```json
{
  "message": "Resume uploaded",
  "url": "http://localhost:3000/rails/active_storage/...",
  "skills": ["ruby", "rails", "react", "javascript"]
}
```

#### `POST /candidate/:candidate_id/upload_profile_picture`
Upload a profile avatar.

**Request:** `Content-Type: multipart/form-data`, field: `profile_picture`

**Response:**
```json
{
  "message": "Picture uploaded",
  "url": "http://localhost:3000/rails/active_storage/..."
}
```

---

### 8.15 Candidate Job Board *(Candidate JWT required)*

#### `GET /candidate/:candidate_id/jobs`
Lists all active (published) jobs. External candidates see all; company-scoped candidates see only their company's jobs.

**Query params:**
- `title` — ILIKE search on title
- `location` — ILIKE search on location
- `skills` — exact match on required_skills array element
- `experience_level` — exact match

**Response:** Array of job objects (id, title, description, department, location, status, experience_level, required_skills).

#### `GET /candidate/:candidate_id/jobs/:id`
Get a single active job with company info.

---

### 8.16 Candidate Applications *(Candidate JWT required)*

#### `GET /candidate/:candidate_id/dashboard`
Lists all of the candidate's applications, sorted by `applied_at DESC`.

**Response:** Array of application objects with job title and company name.

#### `GET /candidate/:candidate_id/applications/:id`
Get a single application with full interview details (next scheduled interview).

**Response includes:**
```json
{
  "id": 10,
  "job_id": 3,
  "job_title": "Senior Engineer",
  "company_name": "Acme Corp",
  "applied_at": "2026-04-10T09:00:00Z",
  "status": "interview",
  "ai_score": 82.5,
  "interview": {
    "id": 7,
    "round_type": "technical",
    "scheduled_at": "2026-04-22T14:00:00Z",
    "meeting_link": "https://meet.google.com/abc-defg-hij",
    "interviewer": { "id": 9, "name": "Alice Interviewer", "email": "alice@acme.com" }
  }
}
```

#### `POST /candidate/:candidate_id/applications`
Apply to a job. Triggers `ApplicationProcessingJob` asynchronously.

**Request body:**
```json
{
  "application": {
    "job_id": 3,
    "resume_url": "https://example.com/cv.pdf",
    "cover_note": "Excited to join your team!"
  }
}
```

**Response `201 Created`:** Application object.

---

### 8.17 Super Admin *(Super Admin JWT required)*

All routes under `/super-admin/` prefix.

#### `GET /super-admin/companies`
List all companies with their admin user details.

**Response:** Array of company objects with `admin_user: { name, email }`.

#### `POST /super-admin/companies`
Create a new company (Super Admin can pre-activate).

#### `PATCH /super-admin/companies/:id`
Update company status. Key fields: `status` (`pending`, `active`, `rejected`) and `active` boolean.

> Setting `status: "active"` automatically sets `active: true`; `status: "rejected"` sets `active: false`.

---

#### `GET /super-admin/users`
List all users across all companies.

---

#### `GET /super-admin/analytics/summary`
Platform-wide aggregate counts.

**Response:**
```json
{
  "total_companies": 12,
  "active_companies": 9,
  "total_users": 87,
  "total_jobs": 145,
  "total_candidates": 520,
  "total_applications": 1340,
  "total_interviews": 230
}
```

---

## 9. Error Handling

All errors are returned as JSON with an appropriate HTTP status code:

| HTTP Status | Meaning | Example Response |
|---|---|---|
| `400 Bad Request` | Invalid input (missing file) | `{ "error": "No file provided" }` |
| `401 Unauthorized` | Missing or invalid JWT | `{ "error": "Unauthorized" }` |
| `403 Forbidden` | Valid auth, insufficient permissions | `{ "error": "Forbidden" }` |
| `403 Forbidden` | Company pending/rejected and accessing restricted route | `{ "error": "Company Pending Approval" }` |
| `404 Not Found` | Record not found | `{ "error": "Not found" }` |
| `422 Unprocessable Entity` | Validation errors | `{ "errors": ["Email has already been taken"] }` |

---

## 10. File Storage (Active Storage)

**Candidates** can have two attachments:
- `profile_picture` — stored under the name `profile_picture`
- `resume_file` — stored under the name `resume_file`

Files are accessed via Rails-generated signed URLs. In development, these are served by the Rails process itself.

**Configuration (`config/storage.yml`):**
```yaml
local:
  service: Disk
  root: <%= Rails.root.join("storage") %>

test:
  service: Disk
  root: <%= Rails.root.join("tmp/storage") %>
```

**Environment selection (`config/environments/development.rb`):**
```ruby
config.active_storage.service = :local
```

**For production**, configure an S3-compatible service:
```yaml
amazon:
  service: S3
  access_key_id: <%= ENV["AWS_ACCESS_KEY_ID"] %>
  secret_access_key: <%= ENV["AWS_SECRET_ACCESS_KEY"] %>
  region: us-east-1
  bucket: recruiting-ai-files
```

---

## 11. Seeding & Development Data

**File:** `db/seeds.rb`

```bash
# Full seed (clears existing data in development)
bin/rails db:seed

# Or via Docker
docker compose exec backend bin/rails db:seed
```

**Seeded data:**
- 5 roles: `Super Admin`, `Admin`, `Recruiter`, `Hiring Manager`, `Interviewer`
- 1 super admin: `superadmin@example.com` / `password123`
- 1 admin owner: `admin_owner@example.com` / `password123`
- 3 companies (auto-generated names + domains)
- Per company: 2 Recruiters, 1 Hiring Manager, 2 Interviewers
- 15 jobs (5 per company, mixed statuses)
- 50 internal candidates + 3 external candidates
- External candidate logins: `candidate1@example.com`, `candidate2@example.com`, `candidate3@example.com` — password: `password123`
- Applications, interviews, and feedback records with realistic mock data

**Clearing and re-seeding:**
```bash
bin/rails db:drop db:create db:migrate db:seed
```
