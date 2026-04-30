# Complete Project Idea-

# 📘 HR RECRUITMENT MANAGEMENT SYSTEM

## 📦 MEGA SECTION 1 — FOUNDATION & SYSTEM DESIGN

---

# 1. 📌 INTRODUCTION

## 1.1 Purpose

The purpose of this project is to design and develop a **web-based HR Recruitment Management System (Applicant Tracking System - ATS)** that simplifies and structures the hiring workflow for organizations.

The system enables:

- Efficient job posting and management
- Structured candidate application tracking
- Organized hiring pipeline visualization
- Interview scheduling and evaluation
- Role-based access for different stakeholders

This system is intentionally designed as a **lean yet scalable solution** suitable for:

- Small teams (1–2 companies)
- Academic/portfolio projects
- Extendable production systems

---

## 1.2 Scope

The application supports a **single-company or limited multi-company environment** with the following actors:

### 👥 User Roles

- Super Admin (minimal control)
- Company Admin
- Recruiter
- Interviewer
- Candidate

### 🎯 Core Functional Areas

- Authentication & Authorization
- Company & User Management
- Job Management
- Candidate Management
- Hiring Pipeline (Kanban)
- Interview Management
- Notifications
- Analytics Dashboard

---

## 1.3 Objectives

- Provide a **centralized hiring platform**
- Reduce manual tracking of candidates
- Improve decision-making with structured pipeline
- Ensure **secure and role-based access**
- Maintain **clean and scalable architecture**

---

# 2. 🧱 SYSTEM ARCHITECTURE

## 2.1 Architecture Type

- **Client-Server Architecture**
- **Modular Monolithic Backend**
- RESTful APIs

---

## 2.2 High-Level Components

### 🖥️ Frontend

- React-based UI
- Role-specific dashboards:
    - Candidate View
    - Company View
    - Super Admin View

### ⚙️ Backend

- Node.js + Express
- Modular structure

### 🗄️ Database

- PostgreSQL / MongoDB (normalized schema)

### 🔐 Authentication

- JWT-based authentication
- Google OAuth integration

### 📧 Communication

- Email notifications via SMTP

---

## 2.3 System Design Philosophy

- Avoid over-engineering
- Keep modules **independent but connected**
- Maintain **clean data relationships**
- Optimize for **read-heavy operations** (pipeline, jobs)

---

# 3. 🔄 SYSTEM WORKFLOW (END-TO-END)

---

## 👨‍💻 Candidate Flow

1. User registers/login
2. Completes 4-step profile wizard
3. Browses job listings
4. Applies to job
5. Tracks application status
6. Attends interviews
7. Receives final outcome

---

## 🧑‍💼 Recruiter Flow

1. Creates job posting
2. Publishes job
3. Views applications
4. Moves candidates across pipeline
5. Assigns interviewers
6. Schedules interviews
7. Reviews feedback
8. Makes hiring decision

---

## 🎤 Interviewer Flow

1. Views assigned interviews
2. Conducts interview
3. Submits feedback
4. Suggests candidate progression/rejection

---

## 🏢 Company Admin Flow

1. Registers company
2. Gets approval from Super Admin
3. Invites recruiters/interviewers
4. Manages users

---

## 👑 Super Admin Flow (Minimal)

1. Views companies
2. Approves/rejects companies

---

# 4. 🧩 UI / VIEW ARCHITECTURE

---

## 🔹 Super Admin View (Minimal)

- Company list
- Approval actions

---

## 🔹 Company View

### Sections:

- Company Profile
- Users List (Recruiter + Interviewer)
- Jobs
- Pipeline
- Interviews

👉 Company admin has limited actions

👉 Recruiter & Interviewer operate within this view

---

## 🔹 Candidate View

### Navbar Sections:

- Profile
- Jobs
- Applications
- Interviews

---

## 🔹 Candidate Profile Structure

As defined in your requirements :

### 📌 Sections

1. **Header**
    - Name
    - Avatar
2. **Contact**
    - Email, Phone, Location, Address
3. **Professional Links**
    - LinkedIn
    - GitHub
    - Portfolio
    - Coding platforms
4. **Resume & Summary**
    - Resume upload/reupload
    - Summary editor
5. **Skills & Preferences**
    - Skills list
    - Salary range
    - Preferred role

---

# 5. 🗺️ IMPLEMENTATION PLAN (PHASE-WISE)

---

## 🚀 PHASE 1: FOUNDATION

- Setup backend project
- Setup frontend project
- Database schema creation
- Basic API structure

---

## 🔐 PHASE 2: AUTH SYSTEM

- JWT authentication
- Google OAuth
- Role-based middleware

---

## 🏢 PHASE 3: COMPANY SYSTEM

- Company registration
- Approval flow
- User invite system

---

## 💼 PHASE 4: JOB MANAGEMENT

- Job CRUD
- Job listing UI
- Job filtering

---

## 👨‍💻 PHASE 5: CANDIDATE SYSTEM

- Profile wizard
- Resume upload
- Job application

---

## 📊 PHASE 6: PIPELINE

- Application tracking
- Kanban board
- Stage transitions

---

## 🎤 PHASE 7: INTERVIEWS

- Scheduling
- Feedback system

---

## 🔔 PHASE 8: NOTIFICATIONS

- Email triggers
- Templates

---

## 📊 PHASE 9: ANALYTICS

- Dashboard
- Metrics

---

# 6. 🧠 DATA FLOW OVERVIEW

---

### 🔁 Application Flow

Candidate → Applies → Application Created →

Pipeline → Recruiter Action → Interview → Feedback → Final Decision

---

### 🔁 Interview Flow

Recruiter → Schedule → Interviewer → Feedback → Pipeline Update

---

### 🔁 Notification Flow

Trigger → Backend → Email Service → User

---

# 7. 🧱 MODULE BREAKDOWN (HIGH LEVEL)

| Module | Priority |
| --- | --- |
| Authentication | Medium |
| Company | High |
| Job | High |
| Candidate | High |
| Pipeline | Medium |
| Interview | Medium |
| Notifications | Low |
| Analytics | Low |

---

## 📦 MEGA SECTION 2 — DETAILED FUNCTIONAL REQUIREMENTS (MODULE-WISE)

> Built directly from your finalized requirement sheet
> 
> 
> Each module is structured so you can **convert every point → task / API / feature**
> 

---

# 🔐 MODULE 1: AUTHENTICATION & AUTHORIZATION

*(Priority: Medium | ~30 Requirements)*

### 🧾 Functional Requirements

1. System shall allow users to register using email and password
2. System shall allow login via email/password
3. System shall support login via Google OAuth
4. System shall generate JWT token upon successful login
5. System shall include role and companyId in JWT payload
6. System shall enforce token expiration
7. System shall support refresh token mechanism
8. System shall hash passwords using bcrypt before storage
9. System shall verify email via verification link
10. System shall provide forgot password functionality
11. System shall allow password reset via token validation
12. System shall provide logout functionality
13. System shall implement middleware for route protection
14. System shall implement middleware for role-based access
15. System shall enforce role hierarchy (Admin > Recruiter > Interviewer)
16. System shall restrict access based on companyId
17. System shall prevent cross-company data access
18. System shall store JWT securely (httpOnly/localStorage)
19. System shall handle expired/invalid tokens gracefully
20. System shall prevent duplicate email registration
21. System shall allow linking Google login with email account
22. System shall validate email format strictly
23. System shall enforce password strength rules
24. System shall implement login attempt throttling (basic)
25. System shall log authentication activities
26. System shall assign roles during signup/invite
27. System shall support invite-based registration for recruiters/interviewers
28. System shall validate API access at middleware level
29. System shall differentiate candidate vs company login flows
30. System shall implement CORS and secure headers
31. System shall support CSRF protection (if cookies used)
32. System shall implement rate limiting for auth endpoints

---

# 🏢 MODULE 2: COMPANY & USER MANAGEMENT

*(Priority: High | ~35 Requirements)*

### 🧾 Functional Requirements

1. System shall allow Company Admin to register company
2. System shall provide a 2-step company registration wizard
3. System shall store company details (name, location, etc.)
4. System shall assign default avatar (1 of 6 predefined)
5. System shall mark company as “Pending” after registration
6. System shall require Super Admin approval for activation
7. System shall restrict login until company is approved
8. System shall allow Super Admin to approve/reject companies
9. System shall create a company-specific workspace upon approval
10. System shall provide a dedicated company dashboard
11. System shall display company profile details
12. System shall allow Company Admin to invite users via email
13. System shall allow assigning roles (Recruiter, Interviewer)
14. System shall generate invite token links
15. System shall validate invite token expiry
16. System shall allow users to accept invite and register
17. System shall maintain user-company mapping
18. System shall display list of company users
19. System shall allow filtering users by role
20. System shall allow Company Admin to edit user details
21. System shall allow Company Admin to deactivate users
22. System shall allow removing users from company
23. System shall prevent unauthorized role escalation
24. System shall enforce role integrity rules
25. System shall allow profile editing for users
26. System shall track user activity status
27. System shall send email on invite
28. System shall support assigning multiple interviewers
29. System shall allow bulk invite (basic optional)
30. System shall maintain strict company data isolation
31. System shall display company admin dashboard summary
32. System shall provide sidebar navigation for company view
33. System shall restrict company admin to limited controls
34. System shall allow basic company settings management
35. System shall ensure only authorized users access company data

---

# 💼 MODULE 3: JOB MANAGEMENT

*(Priority: High | ~30 Requirements)*

### 🧾 Functional Requirements

1. System shall allow recruiters to create job postings
2. System shall include job fields (title, description, skills, salary, location)
3. System shall allow defining application deadline
4. System shall assign recruiter to job
5. System shall set job status (Draft / Open / Closed)
6. System shall allow publishing job to job board
7. System shall allow editing job details
8. System shall allow deleting job postings
9. System shall allow viewing all jobs list
10. System shall support filtering jobs by status
11. System shall support searching jobs
12. System shall allow adding required skills (tags)
13. System shall validate job input fields
14. System shall prevent empty job posting
15. System shall track number of applicants per job
16. System shall display job on candidate job board
17. System shall enable/disable apply button based on deadline
18. System shall display company information on job listing
19. System shall restrict editing to recruiter/admin
20. System shall implement pagination for job listing
21. System shall allow sorting jobs by date
22. System shall support tag-based filtering
23. System shall expose API for job retrieval
24. System shall validate salary input ranges
25. System shall maintain job ownership mapping
26. System shall track job status changes
27. System shall allow reopening closed jobs
28. System shall maintain job creation timestamps
29. System shall ensure consistent job visibility rules
30. System shall prevent duplicate job creation spam

---

# 👨‍💻 MODULE 4: CANDIDATE MANAGEMENT

*(Priority: High | ~35 Requirements)*

### 🧾 Functional Requirements

1. System shall allow candidate signup/login
2. System shall support Google login
3. System shall provide a 4-step profile creation wizard
4. System shall store candidate personal details
5. System shall allow resume upload (PDF)
6. System shall allow resume reupload/delete
7. System shall allow editing profile anytime
8. System shall validate profile inputs (email, links, file)
9. System shall display candidate profile view
10. System shall provide candidate dashboard
11. System shall allow browsing job listings
12. System shall allow searching jobs
13. System shall support job filtering (location, salary, skills)
14. System shall allow applying to jobs
15. System shall prevent duplicate applications
16. System shall track applied jobs
17. System shall display application status
18. System shall allow withdrawing applications
19. System shall display interview schedule
20. System shall maintain application history
21. System shall display pipeline stage per application
22. System shall send email alerts on updates
23. System shall support pagination for jobs
24. System shall display profile completeness indicator
25. System shall enforce profile completion before applying
26. System shall ensure secure storage of candidate data
27. System shall restrict unauthorized access
28. System shall allow updating skills and preferences
29. System shall store professional links (GitHub, LinkedIn, etc.)
30. System shall allow summary editing
31. System shall display resume preview
32. System shall maintain consistency with pipeline updates
33. System shall sync interview updates
34. System shall maintain candidate activity logs

---

# 📊 MODULE 5: APPLICATION & HIRING PIPELINE

*(Priority: Medium | ~35 Requirements)*

### 🧾 Functional Requirements

1. System shall create application record on job apply
2. System shall assign default stage = “Applied”
3. System shall define pipeline stages:
    
    Applied → Screening → Shortlisted → Interview 1 → Interview 2 → Offer → Hired / Rejected
    
4. System shall allow recruiters to view applications
5. System shall display applications in Kanban board
6. System shall allow stage transitions
7. System shall record stage history
8. System shall allow filtering candidates by stage
9. System shall allow assigning interviewer
10. System shall allow proceeding/rejecting candidates
11. System shall highlight top candidates
12. System shall allow bulk movement of candidates
13. System shall display candidate cards
14. System shall show candidate resume preview
15. System shall count candidates per stage
16. System shall maintain separate pipeline per job
17. System shall show pipeline summary
18. System shall store recruiter actions
19. System shall maintain audit trail
20. System shall allow restoring candidates
21. System shall auto-update candidate status
22. System shall sync candidate dashboard
23. System shall allow manual override
24. System shall support role-based restrictions
25. System shall support pagination
26. System shall filter candidates by skills/experience
27. System shall allow marking favorites
28. System shall allow exporting candidate list (optional)
29. System shall handle withdrawn applications
30. System shall ensure consistency across modules
31. System shall prevent invalid stage transitions (optional)
32. System shall display candidate score (placeholder)
33. System shall allow quick actions in UI
34. System shall maintain data integrity
35. System shall ensure real-time UI updates (basic refresh)

---

# 🎤 MODULE 6: INTERVIEW MANAGEMENT

*(Priority: Medium | ~25 Requirements)*

### 🧾 Functional Requirements

1. System shall allow recruiter to schedule interviews
2. System shall allow assigning interviewer
3. System shall define interview types (Aptitude, Technical)
4. System shall allow setting date and time
5. System shall send email notifications to candidate & interviewer
6. System shall display interview details to candidate
7. System shall display interviewer dashboard
8. System shall list assigned interviews
9. System shall allow interviewer to submit feedback
10. System shall include rating + comments
11. System shall store interview result
12. System shall update candidate stage after feedback
13. System shall allow rescheduling
14. System shall allow cancellation
15. System shall notify changes via email
16. System shall restrict interviewer access
17. System shall display interview status
18. System shall track completion
19. System shall link interview to job/application
20. System shall maintain feedback history
21. System shall display interview timeline
22. System shall validate scheduling inputs
23. System shall allow candidate confirmation
24. System shall ensure feedback submission before progression
25. System shall maintain audit logs

---

# 🔔 MODULE 7: NOTIFICATIONS SYSTEM

*(Priority: Low | ~20 Requirements)*

### 🧾 Functional Requirements

1. System shall send email on user signup
2. System shall send email on company approval
3. System shall send invite emails
4. System shall send job application confirmation
5. System shall send interview scheduling email
6. System shall send interview reschedule email
7. System shall send interview result email
8. System shall use email templates
9. System shall inject dynamic content
10. System shall integrate SMTP service
11. System shall log email delivery status
12. System shall retry failed emails (basic)
13. System shall implement notification queue (basic)
14. System shall prevent duplicate emails
15. System shall trigger notifications based on events
16. System shall support async email sending
17. System shall handle errors gracefully
18. System shall allow template reuse
19. System shall maintain notification logs
20. System shall ensure consistent notification delivery

---

# 📊 MODULE 8: ANALYTICS DASHBOARD

*(Priority: Low | ~20 Requirements)*

### 🧾 Functional Requirements

1. System shall display total jobs count
2. System shall display total candidates
3. System shall show applications per job
4. System shall display pipeline distribution
5. System shall visualize candidate flow
6. System shall render charts (basic)
7. System shall allow filtering by job
8. System shall allow filtering by time
9. System shall display dashboard widgets
10. System shall provide aggregation APIs
11. System shall enforce role-based visibility
12. System shall display company-level analytics
13. System shall show summary metrics
14. System shall support responsive UI
15. System shall optimize dashboard load time
16. System shall maintain data accuracy
17. System shall allow basic drill-down
18. System shall update data periodically
19. System shall handle empty states
20. System shall ensure consistent visualization

---

## 📦 MEGA SECTION 3 — NON-FUNCTIONAL REQUIREMENTS + TASK EXECUTION PLAN

---

# ⚙️ 1. NON-FUNCTIONAL REQUIREMENTS

---

## 🔐 1.1 Security Requirements

1. All passwords must be hashed using bcrypt
2. All APIs must be protected using JWT authentication
3. Role-based authorization must be enforced at middleware level
4. Users must only access data belonging to their company
5. Cross-company data access must be strictly prevented
6. Input validation must be enforced on all APIs
7. Protection against common attacks:
    - XSS
    - CSRF (if cookies used)
    - Injection attacks
8. Secure HTTP headers must be configured
9. Sensitive data must never be exposed in API responses
10. File uploads (resume) must be validated (type & size)
11. Authentication endpoints must implement rate limiting
12. Login attempts must be throttled
13. Tokens must expire after a defined duration
14. Refresh token mechanism must be secure
15. Email verification must be enforced before access
16. Audit logs must track sensitive actions
17. HTTPS must be used in production
18. Role escalation must be prevented strictly
19. Invite tokens must be time-bound
20. API access must be validated at every request

---

## ⚡ 1.2 Performance Requirements

1. API response time should be < 500ms (average)
2. Database queries must be optimized with indexing
3. Pagination must be implemented for large datasets
4. Avoid N+1 query problems
5. Pipeline data retrieval must be optimized (frequent use case)
6. Lazy loading for frontend components
7. Minimize payload size in APIs
8. Use efficient filtering queries
9. Cache static data where possible (optional basic)
10. Optimize dashboard queries
11. Avoid unnecessary joins/aggregations
12. Handle concurrent users efficiently
13. Background processing for email sending
14. Optimize file upload handling
15. Ensure smooth Kanban board performance

---

## 📈 1.3 Scalability Requirements

1. Backend must follow modular architecture
2. Code must be structured for future multi-tenant support
3. Database schema must support extension
4. Services must be loosely coupled
5. APIs must be versionable
6. Support horizontal scaling (future)
7. Avoid tight coupling between modules
8. Use environment-based configurations
9. Modular folder structure must be followed
10. Ability to add new roles in future
11. Ability to add AI features later
12. Ability to integrate external APIs

---

## 🧩 1.4 Maintainability Requirements

1. Code must follow clean architecture principles
2. Proper naming conventions must be used
3. Modular code structure must be maintained
4. Reusable services/functions must be created
5. Error handling must be centralized
6. Logging must be consistent
7. Environment variables must be used
8. Code should be well-documented
9. APIs should follow REST standards
10. Avoid duplicate logic
11. Version control (Git) must be used properly
12. Clear separation of concerns (controller/service/repo)

---

## 🌐 1.5 Usability Requirements

1. UI must be simple and intuitive
2. Navigation must be consistent across modules
3. Forms must include validation messages
4. Dashboard must be clean and readable
5. Kanban board must be user-friendly
6. Candidate profile UI must be structured clearly
7. Loading states must be displayed
8. Error messages must be meaningful
9. Responsive design must be supported
10. Minimal clicks for core actions

---

## 🔄 1.6 Reliability Requirements

1. System must handle API failures gracefully
2. Retry mechanism for email failures
3. Database transactions must maintain consistency
4. Prevent partial data writes
5. Ensure data integrity across modules
6. Backup strategy (basic)
7. Logs must capture failures
8. Avoid system crashes due to invalid inputs
9. Ensure consistent pipeline state
10. Handle edge cases (withdrawn applications, etc.)

---

# 🧱 2. COMPLETE PROJECT TASK BREAKDOWN (BUILD PLAN)

This is the **most important part for you**.

👉 Each module = **Mini project**

👉 Each task = **Implementable unit**

---

# 🔐 MODULE 1: AUTH TASKS

### Backend

- Setup auth routes
- Implement JWT generation
- Implement login/register APIs
- Integrate Google OAuth
- Password hashing (bcrypt)
- Email verification flow
- Forgot/reset password APIs
- Role-based middleware
- Auth logging

### Frontend

- Login UI
- Signup UI
- Google login button
- Forgot password UI
- Token handling logic

---

# 🏢 MODULE 2: COMPANY TASKS

### Backend

- Company schema & APIs
- Company registration wizard logic
- Approval API (super admin)
- Invite system (token-based)
- User-company mapping
- Role assignment logic

### Frontend

- Company registration form (2-step)
- Company dashboard UI
- User management page
- Invite UI
- Sidebar navigation

---

# 💼 MODULE 3: JOB TASKS

### Backend

- Job CRUD APIs
- Job filtering/search APIs
- Job skill handling
- Applicant count logic

### Frontend

- Job creation form
- Job listing page
- Job filtering UI
- Job detail page

---

# 👨‍💻 MODULE 4: CANDIDATE TASKS

### Backend

- Candidate profile schema
- Profile wizard APIs
- Resume upload handling
- Application APIs

### Frontend

- Profile wizard (4-step)
- Candidate dashboard
- Job browsing UI
- Application tracking UI

---

# 📊 MODULE 5: PIPELINE TASKS

### Backend

- Application schema
- Stage update API
- Stage history tracking
- Pipeline retrieval API

### Frontend

- Kanban board UI
- Drag-drop implementation
- Candidate cards UI
- Filters & search

---

# 🎤 MODULE 6: INTERVIEW TASKS

### Backend

- Interview schema
- Schedule interview API
- Feedback API
- Status update logic

### Frontend

- Interview scheduling UI
- Interview dashboard (interviewer)
- Feedback form UI

---

# 🔔 MODULE 7: NOTIFICATION TASKS

### Backend

- Email service setup (SMTP)
- Template system
- Event-based triggers

### Frontend

- Basic notification handling (optional UI)

---

# 📊 MODULE 8: ANALYTICS TASKS

### Backend

- Aggregation APIs
- Metrics calculation

### Frontend

- Dashboard charts
- Summary widgets

---

# 🧱 3. SUGGESTED BACKEND STRUCTURE

```
/src
  /modules
    /auth
    /company
    /job
    /candidate
    /application
    /interview
    /notification
    /analytics
  /middlewares
  /utils
  /config
```

# Folder Structure (Best Practice — Feature + Layer Hybrid)

👉 This is the **current industry-standard approach** for scalable Node.js apps.

```
/src
  /modules# Feature-based (core of your app)
    /auth
      auth.controller.ts
      auth.service.ts
      auth.repository.ts
      auth.routes.ts
      auth.validator.ts
      auth.types.ts

    /company
      company.controller.ts
      company.service.ts
      company.repository.ts
      company.routes.ts

    /job
      job.controller.ts
      job.service.ts
      job.repository.ts
      job.routes.ts

    /candidate
    /application
    /interview

  /shared# Cross-cutting concerns
    /middlewares
      auth.middleware.ts
      role.middleware.ts
    /utils
      logger.ts
      response.ts
    /constants
    /errors
      AppError.ts

  /config
    db.ts
    env.ts

  /loaders# App initialization (optional but clean)
    express.ts
    routes.ts

  app.ts
  server.ts
```

---

# 🧠 FINAL PROJECT EXECUTION STRATEGY

---

## 🧭 Build Order (IMPORTANT)

1. Auth
2. Company
3. Job
4. Candidate
5. Application
6. Pipeline UI
7. Interview
8. Notifications
9. Analytics

---

## 🔁 Development Approach

- Build backend first (core APIs)
- Then frontend module-by-module
- Test each module independently
- Integrate gradually

# API Design

Base Endpoint design-

Note: From the below is the overall API Design of the application, based on which the application should be proceeded → And this application 

### **Admin Module**

- `GET /admin/companies` — List all companies (filterable by status)
- `GET /admin/companies/:id` — Get company details
- `PATCH /admin/companies/:id/approve` — Approve company
- `PATCH /admin/companies/:id/reject` — Reject company (body: `{ reason: "..." }`)

### Recruiter

**Job Management**

- `POST /jobs` — Create job
- `GET /jobs` — List all jobs (paginated, filterable)
- `GET /jobs/:id` — Get job details
- `PATCH /jobs/:id` — Update job
- `PATCH /jobs/:id/status` — Change status (publish/close/reopen)
- `DELETE /jobs/:id` — Delete job

**Pipeline**

- `GET /jobs/:jobId/pipeline` — Get Kanban board data
- `GET /jobs/:jobId/pipeline/summary` — Pipeline summary view
- `PATCH /applications/:id/stage` — Move candidate to new stage
- `POST /applications/bulk-move` — Bulk stage transition
- `GET /applications/:id/history` — Stage transition history
- `GET /applications/:id/resume` — Resume preview

**Interview (Recruiter Side)**

- `POST /interviews` — Schedule interview
- `PATCH /interviews/:id` — Reschedule
- `DELETE /interviews/:id` — Cancel
- `GET /applications/:id/interviews` — Interview timeline for candidate
- `GET /interviews/:id/feedback` — View feedback

### **Interviewer Module**

**Dashboard**

- `GET /api/interviewer/interviews` — List all assigned interviews (filterable by status)

**Interview Details**

- `GET /api/interviews/:id` — Get interview details
- `GET /api/interviews/:id/candidate` — Get candidate profile and resume

**Feedback**

- `POST /api/interviews/:id/feedback` — Submit feedback (rating + comments + recommendation)
- `GET /api/interviews/:id/feedback` — View submitted feedback

### Interview Module

**Scheduling**

- `POST /api/interviews` — Schedule interview for a candidate (Recruiter)
- `GET /api/interviews/:id` — Get interview details
- `PATCH /api/interviews/:id` — Reschedule interview (Recruiter)
- `DELETE /api/interviews/:id` — Cancel interview (Recruiter)

**Interviewer**

- `GET /api/interviewer/interviews` — List all assigned interviews (Interviewer)
- `GET /api/interviews/:id/candidate` — Get candidate details for interview

**Feedback**

- `POST /api/interviews/:id/feedback` — Submit feedback (Interviewer)
- `GET /api/interviews/:id/feedback` — Get feedback (Recruiter)
- `GET /api/candidates/:id/feedback-history` — Get all feedback for a candidate

**[EXTENSION] Live Session**

- `POST /api/interviews/:id/join` — Join interview session
- `POST /api/interviews/:id/end` — End interview session
- `POST /api/interviews/:id/execute` — Execute code via JDoodle proxy
- `POST /api/interviews/:id/save-code` — Auto-save code snapshot

### Company Module

**Authentication**

```tsx
POST /api/auth/signup

{
  "role": "company",
  "email": "user@email.com",
  "password": "123456",
  "name": "Gautham"
}
```

- `POST /api/auth/register` — Submit company + admin registration (Selecting the company profile)
- `POST /api/auth/login` — Login
- `POST /api/auth/google` — Google OAuth
- `GET /api/auth/verify-email?token=` — Verify email
- `POST /api/auth/forgot-password` — Request reset
- `POST /api/auth/reset-password` — Set new password
- `POST /api/auth/refresh` — Refresh token
- `GET /api/company/status` — Check approval status

**Company Profile**

- `GET /api/companies/me/dashboard`  — Shows the company dashboard
- `GET /api/companies/me/profile` — Get company details
- `PATCH /api/companies/me/profile` — Update company details  (contains all the 2 steps of company wizard form)
- `PATCH /api/companies/me/settings` — Update company settings

**Invitations**

- `POST /api/companies/me/invitations` — Send invitation (email + role)
- `GET /api/companies/me/invitations` — List pending invitations
- `POST /api/companies/me/invitations/bulk` — Bulk invite (optional)
- `POST /api/auth/register/invite?token=` — Complete invite registration (public)

**User Management - (Refers to the Interviewers & Recruiters)**

- `GET /api/companies/me/users` — List all users (filterable by role)
- `PATCH /api/companies/me/users/:userId` — Edit user details
- `PATCH /api/companies/me/users/:userId/deactivate` — Deactivate user
- `DELETE /api/companies/me/users/:id` — Remove user

### Candidate Module

**Authentication -**

Request Example for Authentication - 

```tsx
POST /api/auth/signup

{
  "role": "candidate",   // or "company"
  "email": "user@email.com",
  "password": "123456",
  "name": "Gautham"
}
```

- `POST /api/auth/signup`— Candidate signup
- `POST /api/auth/login` — Login
- `POST /api/auth/google` — Google OAuth
- `GET /api/auth/verify-email?token=` — Verify email
- `POST /api/auth/forgot-password` — Request reset
- `POST /api/auth/reset-password` — Set new password
- `POST /api/auth/refresh` — Refresh token
- `POST /api/auth/logout`— Logging out

**Profile**

- `GET /api/candidate/profile` — Get profile
- `PATCH /api/candidate/profile/step/1` — Save Step 1
- `PATCH /api/candidate/profile/step/2` — Save Step 2
- `PATCH /api/candidate/profile/step/3` — Save Step 3
- `PATCH /api/candidate/profile/step/4` — Save Step 4
- `PATCH /api/candidate/me/profile` — Update any profile section
- `POST /api/candidate/me/resume` — Upload resume
- `DELETE /api/candidate/me/resume` — Delete resume.

**Jobs**

- `GET /api/jobs` — Browse open jobs (paginated, filterable)
- `GET /api/jobs/:id` — Job details

**Applications**

- `POST /api/applications` — Apply to job
- `GET /api/candidate/applications` — List all applications
- `GET /api/candidate/applications/:id` — Application detail with pipeline stage
- `PATCH /api/candidate/applications/:id/withdraw` — Withdraw application

**Interviews**

- `GET /api/candidate/interviews` — View interview schedule
- `GET /api/interviews/me`

`/api/interviews/me
/api/interviews/:id
/api/interviews/:id/join`

## **Database Schema Reference**

### **5.1 `companies`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK | Auto-increment |
| `name` | string NOT NULL | Company display name |
| `domain` | string UNIQUE | e.g. `acme.com` |
| `company_size` | string | e.g. `1-50`, `51-200` |
| `industry` | string | e.g. `Technology` |
| `address_line1/2` | string | Physical address |
| `city, state, country, postal_code` | string | Address components |
| `contact_email, contact_phone` | string | Primary contact |
| `status` | string DEFAULT `'active'` | `pending`, `active`, `rejected` |
| `active` | boolean DEFAULT `true` NOT NULL | Derived from status |
| `admin_user_id` | bigint FK → users | Company owner |

**Indexes:** `active`, `status`, `domain` (unique), `admin_user_id`

---

### **5.2 `users`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `email` | string NOT NULL UNIQUE |  |
| `password_digest` | string NOT NULL | BCrypt hash |
| `name` | string |  |
| `company_id` | bigint FK → companies | Tenant membership |

**Indexes:** `email` (unique), `company_id`

---

### **5.3 `roles` & `memberships`**

`roles`: id, name (unique). Seeded values: `Super Admin`, `Admin`, `Recruiter`, `Hiring Manager`, `Interviewer`.

`memberships`: user_id + role_id (unique composite). Bridges Users ↔ Roles.

---

### **5.4 `jobs`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `title` | string NOT NULL |  |
| `description` | text NOT NULL |  |
| `status` | string DEFAULT `'draft'` | `draft`, `published`, `closed` |
| `department` | string |  |
| `location` | string |  |
| `experience_level` | string | `entry`, `mid`, `senior` |
| `required_skills` | string[] DEFAULT `[]` | PostgreSQL array |
| `company_id` | bigint FK → companies NOT NULL |  |
| `created_by_id` | bigint FK → users | Creating recruiter |

**Indexes:** `company_id`, `created_by_id`

---

### **5.5 `candidates`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `name` | string NOT NULL |  |
| `email` | string NOT NULL | Unique when `company_id IS NULL` |
| `phone` | string |  |
| `password_digest` | string | External candidates only |
| `location` | string |  |
| `resume_url` | string | External URL |
| `linkedin_url, github_url, portfolio_url` | string |  |
| `status` | string DEFAULT `'new'` | `new`, `screening`, `interview`, `offer`, `hired`, `rejected` |
| `resume_text` | text | Extracted resume body |
| `skills` | string[] DEFAULT `[]` | Parsed/user-supplied |
| `ai_match_score` | decimal(5,2) | Last computed match score |
| `summary` | text | Professional summary |
| `resume_data` | jsonb DEFAULT `{}` | Parsed resume metadata |
| `experience` | jsonb DEFAULT `[]` | Work experience array |
| `preferences` | jsonb DEFAULT `{}` | preferred_role, location, salary range |
| `current_step` | integer DEFAULT `1` | Onboarding step (1–4) |
| `onboarding_completed` | boolean DEFAULT `false` | Wizard completion flag |
| `profile_completion` | integer DEFAULT `0` | 0–100 percentage |
| `profile_strength_score` | decimal(5,2) DEFAULT `0.0` | Weighted quality score |
| `company_id` | bigint FK → companies | NULL for external candidates |

**Indexes:** `company_id + email`, `company_id`, `email` (partial unique when company_id IS NULL), `onboarding_completed`

---

### **5.6 `applications`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `job_id` | bigint FK NOT NULL |  |
| `candidate_id` | bigint FK NOT NULL |  |
| `user_id` | bigint FK | Recruiter who created (NULL for self-applied) |
| `status` | string DEFAULT `'applied'` | Pipeline status |
| `applied_at` | datetime NOT NULL |  |
| `resume_url` | string | Snapshot at application time |
| `cover_note` | text |  |
| `ai_score` | decimal(5,2) | Resume–JD match |
| `parsed_skills` | string[] DEFAULT `[]` | Skills at application time |

**Unique index:** `(job_id, candidate_id)` — one application per job per candidate

---

### **5.7 `interviews`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `application_id` | bigint FK NOT NULL |  |
| `round_type` | string NOT NULL | `phone`, `screening`, `technical`, `behavioral`, `hr`, `final` |
| `interviewer_id` | bigint FK → users |  |
| `scheduled_at` | datetime NOT NULL |  |
| `status` | string DEFAULT `'scheduled'` | `scheduled`, `completed`, `cancelled` |
| `meeting_link` | string | Zoom/Meet URL |

---

### **5.8 `feedbacks`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK |  |
| `interview_id` | bigint FK NOT NULL |  |
| `rating` | integer NOT NULL | 1–5 |
| `strengths` | text |  |
| `weaknesses` | text |  |
| `recommendation` | string NOT NULL | `strong_hire`, `hire`, `no_hire`, `strong_no_hire` |

## ER Diagram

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