# Candidate System — Deep Analysis & Flow Mapping Report

**Project:** Recruiting AI Platform  
**Module:** Candidate Management  
**Author:** Engineering Analysis  
**Scope:** Full candidate journey — Login → Job Board → Apply → Dashboard → Interview → Feedback  
**Document Version:** 1.0  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current Candidate Journey Map](#2-current-candidate-journey-map)
3. [Module-by-Module Deep Analysis](#3-module-by-module-deep-analysis)
   - 3.1 Authentication (Login / Signup)
   - 3.2 Public Job Board
   - 3.3 Authenticated Job Board & Job Details
   - 3.4 Application Flow (Apply)
   - 3.5 Candidate Dashboard
   - 3.6 Application Status & Interview Details
   - 3.7 Feedback Visibility
4. [API Flow Documentation](#4-api-flow-documentation)
5. [State Transition Diagram](#5-state-transition-diagram)
6. [Data Dependency Map](#6-data-dependency-map)
7. [Gap Analysis Report](#7-gap-analysis-report)
   - 7.1 Missing Features
   - 7.2 Broken / Incomplete Navigation
   - 7.3 Redundant Steps
   - 7.4 UX & Design Gaps
   - 7.5 Backend Gaps
8. [Priority Matrix](#8-priority-matrix)
9. [Recommendations & Next Steps](#9-recommendations--next-steps)

---

## 1. Executive Summary

The Recruiting AI platform has a candidate-facing module that is architecturally separated from the recruiter/admin module. This is the correct design: a dedicated `CandidateAuthContext`, a separate `candidateApi.js` Axios instance, and independent JWT tokens keyed on `candidate_id`. The module covers the end-to-end journey from job discovery to application submission and status tracking.

However, after a thorough code-level audit across all frontend pages, hooks, context, backend controllers, models, routes, schema, and services, **the candidate module is functionally incomplete in several critical areas** and has notable gaps in navigation continuity, missing self-service screens, weak error feedback, and absent post-application engagement surfaces (feedback, interview confirmation, notifications). The candidate has no persistent identity beyond a login — there is no profile page, no editable contact details, no notification center, and no feedback/rating visibility.

The sections below document every existing feature, every gap, and every recommendation in full detail.

---

## 2. Current Candidate Journey Map

The diagram below represents the actual implemented state of the candidate journey, distinguishing fully working states from partially implemented or missing ones.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CANDIDATE JOURNEY MAP                              │
└─────────────────────────────────────────────────────────────────────────────┘

  [PUBLIC ZONE — No Auth Required]
  ─────────────────────────────────────────────────────────────────
  
  Landing / URL → /candidate/jobs  (JobBoard.jsx)
        │
        ├── Search & Filter (title, location, skills, experience) ✅
        ├── Job Card List ✅
        ├── Click "View" → /candidate/jobs/:id (JobDetails.jsx) ✅
        │       └── Job description, meta, company ✅
        │             └── "Apply Now" → /candidate/apply/:jobId
        │                     └── if NOT authenticated → redirect to /candidate/login ✅
        │                     └── if authenticated → ApplyJob.jsx ✅
        │
        ├── "Sign In" → /candidate/login ✅
        └── "Sign Up" → /candidate/signup ✅

  [AUTH ZONE — CandidateProtectedRoute]
  ─────────────────────────────────────────────────────────────────
  
  /candidate/login → CandidateLogin.jsx
        │
        ├── POST candidate/login ✅
        ├── Success → stores candidateToken + candidate in localStorage ✅
        └── Redirect → /candidate/dashboard ✅ (or intended apply path ❌ no redirect-back)

  /candidate/signup → CandidateSignup.jsx
        │
        ├── POST candidate/signup ✅
        └── Redirect → /candidate/login ✅

  /candidate/dashboard → CandidateDashboard.jsx  [PROTECTED]
        │
        ├── GET candidate/dashboard → list of my applications ✅
        ├── Application cards: title, company, date, status, ai_score ✅
        ├── Click "View Details" → /candidate/applications/:id ✅
        ├── "Browse Jobs" (when no applications) → /candidate/jobs ✅
        └── No profile section ❌
            No notifications ❌
            No resume/skills section ❌
            No interview calendar ❌
            No stats/summary cards ❌

  /candidate/applications/:id → ApplicationStatus.jsx  [PROTECTED]
        │
        ├── GET candidate/applications/:id ✅
        ├── Application info: job title, company, status, resume_url, cover_note ✅
        ├── Interview details when status = "interview" ✅
        │       └── scheduled_at, meeting_link, round_type, interviewer_id ✅
        │       └── interviewer NAME missing ❌ (only ID shown)
        │       └── interviewer email / calendar invite missing ❌
        └── Feedback/rating visibility missing ❌
            Post-interview outcome not surfaced ❌
            "Withdraw application" missing ❌

  /candidate/apply/:jobId → ApplyJob.jsx  [PROTECTED]
        │
        ├── POST candidate/applications ✅
        ├── resume_url (text field) ✅
        ├── cover_note (textarea) ✅
        └── No resume file upload ❌
            No pre-fill from candidate profile ❌
            No duplicate-application guard in UI ❌

  [MISSING PAGES — Not Implemented]
  ─────────────────────────────────────────────────────────────────
  ❌ /candidate/profile         → Candidate profile management
  ❌ /candidate/notifications   → Status-change notifications
  ❌ /candidate/interviews      → Upcoming interviews calendar view
  ❌ /candidate/feedback        → Post-interview feedback visibility
  ❌ /candidate/resume          → Resume builder / upload manager
```

---

## 3. Module-by-Module Deep Analysis

### 3.1 Authentication (Login / Signup)

**Files:** `CandidateLogin.jsx`, `CandidateSignup.jsx`, `useCandidateAuth.js`, `CandidateAuthContext.jsx`, `candidateApi.js`, `candidate_auth_controller.rb`

#### What Works ✅
- Completely separate from recruiter auth. Uses its own context (`CandidateAuthContext`), its own Axios instance (`candidateApi.js`), its own localStorage keys (`candidateToken`, `candidate`), and its own JWT claim (`candidate_id`).
- `useCandidateAuth.js` handles both `signup` and `login`, catches errors gracefully (does not rethrow), sets error state for the UI.
- Login success stores token + candidate object in localStorage and updates context.
- `CandidateProtectedRoute` correctly guards `/candidate/dashboard` and `/candidate/applications/:id`.
- Backend `CandidateAuthenticatable` concern decodes the JWT, looks up `Candidate` by `candidate_id`, sets `current_candidate`.
- Backend `CandidateAuthController#signup` correctly sets `company_id: nil` and `status: 'new'`.
- Backend returns `422` on validation failure and `401` on bad credentials.

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | No **redirect-back after login**: When a non-authenticated candidate clicks "Apply Now", they are sent to `/candidate/login`, but after login they land on `/candidate/dashboard` — not on the apply page they originally requested. The intended `jobId` is lost. | High |
| 2 | No **"Forgot Password" / password reset** flow for candidates. The backend `Candidate` model has `has_secure_password` but there are no reset endpoints or UI. | Medium |
| 3 | `CandidateSignup.jsx` collects `name`, `email`, `password`, `password_confirmation` only. Fields `phone`, `location`, `skills` (array) are accepted by the backend (`CandidateAuthController#signup_params`) but are silently ignored by the frontend form. | Medium |
| 4 | No email verification step. The candidate account is active immediately after signup. | Low |
| 5 | No "Remember me" option; `candidateToken` is stored in `localStorage` indefinitely (no expiry awareness in the frontend). The JWT itself has an expiry, but the UI never reacts gracefully to token expiry mid-session beyond a generic error. | Low |
| 6 | `candidateApi.js` 401 interceptor clears `candidateToken` and dispatches `candidateAuthChange` but there is no corresponding listener in `CandidateAuthContext` that re-checks localStorage on that event, meaning the context may stay stale if the token expires mid-session. | Medium |

---

### 3.2 Public Job Board

**Files:** `JobBoard.jsx`, `usePublicJobs.js`, `public/jobs_controller.rb`

#### What Works ✅
- `GET /public/jobs` is called correctly — no auth header needed.
- Client-side filtering by title, location, experience (via query params forwarded to the backend).
- Skills filter field exists in the UI.
- Each job card renders title, department, location, experience level, and required skills tags.
- "Apply Now" button exists and correctly redirects non-authenticated users to `/candidate/login`.

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **Skills filter does not submit correctly**: The `skills` filter in `usePublicJobs.js` is assembled as `params.skills = filters.skills` (a raw comma-separated string). The backend `Public::JobsController` checks `params[:skills]&.split(',')` — if the UI sends an empty string on clear, it may return no results. No debounce on the search input; every keystroke triggers an API call. | Medium |
| 2 | **No pagination**: All jobs are fetched in a single request. At scale this becomes a performance issue. The backend has no `page` / `per_page` support on `/public/jobs`. | Medium |
| 3 | **No empty-state illustration** when filters return no jobs — only a text message. | Low |
| 4 | **No "Save Job / Bookmark" feature**: Candidates cannot save interesting jobs for later. | Medium |
| 5 | The job card does not display **salary range** (not in the backend schema either). | Low |
| 6 | **No sorting options** (newest first, most relevant, etc.). | Low |
| 7 | When a candidate IS authenticated, `JobBoard.jsx` switches to `GET /candidate/jobs` — but `usePublicJobs` is still the hook used; it always calls the public endpoint. The authenticated scoped endpoint (`/candidate/jobs`) is only called from `JobDetails.jsx` which checks `candidateToken` directly. This dual-source inconsistency means an authenticated candidate's job board is not scoped by their `company_id` even though the backend supports it. | High |

---

### 3.3 Authenticated Job Board & Job Details

**Files:** `JobDetails.jsx`, `useCandidateApplications.js` (apply action), `candidate_jobs_controller.rb`

#### What Works ✅
- `JobDetails.jsx` correctly branches: if `candidateToken` exists → calls `GET /candidate/jobs/:id`; otherwise → calls `GET /public/jobs/:id`.
- Job description, metadata, skills tags, and company name are displayed.
- "Apply Now" button navigates to `/candidate/apply/:jobId`.

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **No "already applied" guard in the UI**: If a candidate has already applied to a job, the "Apply Now" button is still shown. The backend will reject the duplicate (uniqueness validation on `[candidate_id, job_id]` on `Application`), but the UI receives a confusing `422` error. The job detail page should check the candidate's existing applications and replace the button with "Application Submitted". | High |
| 2 | **Interviewer name not resolved**: The `interview` object in the application detail returns `interviewer_id` (an integer). `JobDetails.jsx` does not render interviewer info, and `ApplicationStatus.jsx` shows the raw ID. | Medium |
| 3 | **No related jobs section** on the job detail page (same department, company, or skills). | Low |
| 4 | `GET /candidate/jobs/:id` returns 404 when the job does not belong to the candidate's company (by design for scoped candidates). However if `current_candidate.company_id` is nil (self-signup), the backend falls back to finding any published job — but the frontend has no fallback UI to handle the 404 gracefully. | Medium |

---

### 3.4 Application Flow (Apply)

**Files:** `ApplyJob.jsx`, `useCandidateApplications.js` (apply), `candidate_applications_controller.rb`

#### What Works ✅
- `POST /candidate/applications` is called with `job_id`, `resume_url`, `cover_note`.
- Candidate ID is pulled from `current_candidate` on the backend (not from the request body).
- On success, the UI navigates to `/candidate/dashboard`.
- The `ApplicationProcessingJob` is enqueued by the backend after application creation (AI score + parsed skills).

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **Resume field is a text input (URL only)**. There is no file upload. Candidates are expected to paste a URL, which is an extremely poor UX for a modern ATS. Backend schema has `resume_url` (string) but there is no Active Storage attachment on `Candidate` or `Application`. | High |
| 2 | **No pre-fill of resume_url**: Even if the candidate has a `resume_url` on their `Candidate` record (from signup or a profile page), the Apply form always starts blank. | Medium |
| 3 | **No confirmation screen / success modal** after applying. The UI simply redirects to the dashboard. A brief "Application submitted!" confirmation with the job name would improve UX significantly. | Medium |
| 4 | **No duplicate guard in UI** (same as mentioned in 3.3 — the gap starts at the job detail page but manifests here as a raw error). | High |
| 5 | **The `cover_note` textarea has no character counter or limit guidance**. The backend column is `text` (unlimited), but UX best practice suggests a soft limit. | Low |
| 6 | **No "Save as Draft"** capability. If a candidate starts writing a cover note and navigates away, all progress is lost. | Low |
| 7 | **No attachment of skills at apply time**. The `Application` model has `parsed_skills` (array), but this is only populated asynchronously by `ApplicationProcessingJob`. The candidate cannot manually curate which of their skills to highlight for this specific application. | Medium |

---

### 3.5 Candidate Dashboard

**Files:** `CandidateDashboard.jsx`, `useCandidateApplications.js` (fetchDashboard), `candidate_applications_controller.rb#dashboard`

#### What Works ✅
- `GET /candidate/dashboard` returns all applications for `current_candidate` with nested job and company data.
- Each application card renders: job title, company name, applied date, status badge, and AI score.
- "View Details" correctly links to `/candidate/applications/:id`.
- "Browse Jobs" CTA is shown when no applications exist.
- Logout is accessible via the `CandidateLayout` header.

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **No summary statistics / KPI cards at the top of the dashboard**: Total Applications, In Progress, Interviews Scheduled, Offers — none of these are surfaced as summary tiles. The recruiter dashboard has these; the candidate dashboard does not. | High |
| 2 | **No upcoming interview widget**: Candidates who have interviews scheduled cannot see them at a glance on the dashboard. They must navigate into each application individually. | High |
| 3 | **No status-based grouping or filtering** on the dashboard. All applications are shown as a flat list regardless of status. As applications accumulate, this becomes unwieldy. | Medium |
| 4 | **No timeline / activity feed**: There is no history of status changes per application. When a status changes, the candidate only sees the current state — not when or why it changed. | Medium |
| 5 | **AI Score display is raw number** (e.g., `0.85`). It should be presented as a percentage or visual bar (e.g., "85% Match") with a brief tooltip explaining what it means. | Medium |
| 6 | **No candidate profile section on the dashboard** ("Your Profile" card with name, email, location, skills, resume link). | High |
| 7 | **No notifications panel** on the dashboard. Status-change emails are sent by `CandidateMailer` on the backend, but there is no in-app notification area. | Medium |
| 8 | **No "Quick Apply" shortcut** to browse and apply to new jobs from within the dashboard without going back to the job board. | Low |
| 9 | The dashboard does not differentiate between applications with different urgency (e.g., "Interview tomorrow" highlighted differently from "Applied 2 months ago"). | Medium |
| 10 | **Backend `GET /candidate/dashboard` returns applications with job and company, but does NOT include interview data** (scheduled_at, meeting_link). To know if an interview is scheduled, the candidate must click into each application. This is a backend API limitation that blocks the "upcoming interviews" widget. | High |

---

### 3.6 Application Status & Interview Details

**Files:** `ApplicationStatus.jsx`, `useCandidateApplications.js` (fetchApplication), `candidate_applications_controller.rb#show`

#### What Works ✅
- `GET /candidate/applications/:id` returns the full application with nested job (title, description, location, company), candidate fields (resume_url, cover_note), and interview details when status = "interview".
- Interview block renders: `scheduled_at` (formatted date/time), `round_type`, `meeting_link`, `interviewer_id`.
- Status badge renders correctly with colour-coded chip.
- "Back to Applications" navigation link is present.

#### Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **Interviewer name is NOT resolved**: The `interview.interviewer_id` is shown as a raw integer because the backend `ApplicationStatus` serialisation only includes the `Interview` record without eagerly loading the `User` (interviewer). The candidate sees "Interviewer ID: 4" instead of "Sarah Kim". | High |
| 2 | **No "Add to Calendar" button** for scheduled interviews. The `meeting_link` is shown as a plain link; there is no ICS/Google Calendar integration. | Medium |
| 3 | **No interview preparation resources section** (e.g., a "Prepare for your interview" card with tips or company info). | Low |
| 4 | **Post-interview state is not handled**: Once an interview's `status` transitions from `scheduled` → `completed`, the candidate sees no change — the interview block simply remains or disappears. There is no "Interview completed — decision pending" state. | High |
| 5 | **No feedback visibility for candidates**: After interview completion and feedback submission by the recruiter, the candidate has no visibility into their rating or recommendation. This is by design in the current spec, but it creates a black-box experience. Even a simplified "Strong Positive / Mixed / Further Review Needed" abstraction would improve trust. | Medium |
| 6 | **"Withdraw Application" is missing**: A candidate cannot retract an application once submitted. The backend has no `DELETE /candidate/applications/:id` or `PATCH status: 'withdrawn'` endpoint. | High |
| 7 | **No cover note editing after submission**. Once submitted, the cover note is read-only and cannot be updated (even before screening begins). | Low |
| 8 | **Multiple rounds not visualised**: The `Interview` model has a `round_type` field (screening, technical, hr), implying multi-round interviews are possible. `ApplicationStatus.jsx` only ever shows one interview block — the first one found. If multiple rounds are scheduled for the same application, only the first is displayed. | Medium |

---

### 3.7 Feedback Visibility

**Files:** `Feedback.jsx` (recruiter-only), `feedback.rb`, `useFeedback.js`

#### What Works (Recruiter Side) ✅
- Recruiter `Feedback.jsx` page + `useFeedback.js` allow recruiter to submit structured feedback (rating, strengths, weaknesses, recommendation).
- `POST /feedback` and `GET /feedback/:interview_id` are recruiter-authenticated routes.

#### Candidate-Side Gaps ❌
| # | Gap | Severity |
|---|-----|----------|
| 1 | **No candidate-facing feedback endpoint**: The backend has no `GET /candidate/feedback` or any scoped feedback visibility for candidates. The recruiter feedback model (`Feedback`) belongs to `Interview`, not to `Candidate` or `Application` directly. | High |
| 2 | **Candidates have no awareness of outcome beyond a status badge**: After "hired" or "rejected" status, there is no message, no personalised note, and no invitation to reapply. | High |
| 3 | **No candidate self-rating / reflection**: After interviews, candidates have no way to log their own impressions (though this is more of a product enhancement). | Low |

---

## 4. API Flow Documentation

The following table documents every candidate-related API call made by the frontend, the hook responsible, and the backend controller action that handles it.

| # | UI Action | HTTP Method + Path | Auth Type | Frontend Hook | Backend Controller#Action | Notes |
|---|-----------|--------------------|-----------|---------------|--------------------------|-------|
| 1 | Signup | `POST /candidate/signup` | None | `useCandidateAuth#signup` | `CandidateAuthController#signup` | Returns JWT + candidate |
| 2 | Login | `POST /candidate/login` | None | `useCandidateAuth#login` | `CandidateAuthController#login` | Returns JWT + candidate |
| 3 | Fetch public jobs | `GET /public/jobs` | None | `usePublicJobs#fetchJobs` | `Public::JobsController#index` | Filters: title, location, skills, experience_level |
| 4 | Fetch public job detail | `GET /public/jobs/:id` | None | `usePublicJobs#fetchJob` | `Public::JobsController#show` | Used when not authenticated |
| 5 | Fetch scoped jobs (auth) | `GET /candidate/jobs` | Candidate JWT | `usePublicJobs#fetchJobs` (not called — gap) | `CandidateJobsController#index` | Company-scoped for internal candidates |
| 6 | Fetch scoped job detail | `GET /candidate/jobs/:id` | Candidate JWT | Inline in `JobDetails.jsx` | `CandidateJobsController#show` | 404 if out of scope |
| 7 | View my applications | `GET /candidate/dashboard` | Candidate JWT | `useCandidateApplications#fetchDashboard` | `CandidateApplicationsController#dashboard` | Returns applications + job + company; no interview data |
| 8 | View single application | `GET /candidate/applications/:id` | Candidate JWT | `useCandidateApplications#fetchApplication` | `CandidateApplicationsController#show` | Returns application + job + company + interview (when scheduled) |
| 9 | Submit application | `POST /candidate/applications` | Candidate JWT | `useCandidateApplications#applyToJob` | `CandidateApplicationsController#create` | Enqueues `ApplicationProcessingJob` |
| 10 | AI processing (async) | Background job | N/A | N/A | `ApplicationProcessingJob#perform` | Parses resume text, sets `ai_score`, `parsed_skills` on Application |
| 11 | Status-change email (async) | Background job | N/A | N/A | `CandidateNotificationJob#perform` | Calls `CandidateMailer.application_status_changed` |

### Missing API Calls (Should Exist)
| # | Feature | Recommended Path | Notes |
|---|---------|-----------------|-------|
| 1 | Get candidate profile | `GET /candidate/profile` | Not implemented |
| 2 | Update candidate profile | `PATCH /candidate/profile` | Not implemented |
| 3 | Withdraw application | `DELETE /candidate/applications/:id` or `PATCH /candidate/applications/:id` (status: withdrawn) | Not implemented |
| 4 | Get notifications | `GET /candidate/notifications` | Not implemented |
| 5 | Get interview feedback summary | `GET /candidate/applications/:id/feedback` | Not implemented |
| 6 | Save / bookmark job | `POST /candidate/saved_jobs` | Not implemented |
| 7 | Get upcoming interviews | Included in dashboard response OR `GET /candidate/interviews` | Backend needs to add interview data to dashboard endpoint |
| 8 | Resume upload (file) | `POST /candidate/resume` (Active Storage) | Not implemented |

---

## 5. State Transition Diagram

### 5.1 Application State Machine

The `Application` model has the following status values. Below is the full transition map with what is visible to the candidate vs. the recruiter.

```
                 ┌─────────────────────────────────────────────────────────┐
                 │              APPLICATION STATUS TRANSITIONS              │
                 └─────────────────────────────────────────────────────────┘

  [Candidate submits] ──→  applied  
                               │
                    [Recruiter screens] 
                               │
                           screening
                               │
                    [Recruiter shortlists]
                               │
                          shortlisted
                               │
                    [Interview scheduled]
                               │
                           interview  ◄──── Candidate CAN see interview details ✅
                               │
                    [Post-interview review]
                               │
                         under_review   ◄── Candidate sees badge only ⚠️
                               │
                        ┌──────┴──────┐
               [Offer]  │             │  [Reject]
                        ▼             ▼
                       offer        rejected  ◄── No explanation to candidate ❌
                        │
               [Hire confirmed]
                        ▼
                       hired  ◄── No celebration / next-step to candidate ❌

  [Recruiter withdraws / closes]
                        ▼
                     rejected  ◄── "Withdrawn" state does not exist ❌
```

**Candidate visibility summary:**
- `applied`, `screening`, `shortlisted`, `interview`, `under_review`, `offer`, `hired`, `rejected` — all displayed as status badges ✅
- Interview details (time, link, round type) — shown only when `status === 'interview'` ✅
- Interviewer name — NOT resolved ❌
- Post-interview outcome details — NOT shown ❌
- No way for candidate to transition their own application (withdraw) ❌

---

### 5.2 Candidate Auth Session State

```
  Not Authenticated
       │
       ├─→ Signup → Login → Authenticated Session (candidateToken in localStorage)
       │                           │
       │              ┌────────────┼────────────┐
       │              ▼            ▼             ▼
       │         Job Board   Dashboard    Apply Page
       │              │            │             │
       │              └────────────┘─────────────┘
       │                           │
       │            Token expires (JWT exp)
       │                           │
       │            candidateApi interceptor clears token ✅
       │            CandidateAuthContext NOT updated ❌ (stale state)
       │                           │
       │            User hits protected route → CandidateProtectedRoute
       │            reads localStorage → finds empty → redirects to login ✅
       └─────────────────────────────────────────────────────────────────
```

---

## 6. Data Dependency Map

Understanding which UI elements depend on which data is critical for identifying loading state issues and missing data joins.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Page / Component          │  Data Required             │  Source / Status  │
├─────────────────────────────────────────────────────────────────────────────┤
│ CandidateDashboard         │ applications[]             │ ✅ GET /candidate/ │
│                            │   └── job { title }        │    dashboard       │
│                            │   └── company { name }     │                   │
│                            │   └── status               │                   │
│                            │   └── ai_score             │                   │
│                            │   └── interview { ... }    │ ❌ NOT included    │
│                            │ candidate { name, email }  │ ❌ NOT displayed   │
│                            │ summary stats              │ ❌ NOT computed    │
├─────────────────────────────────────────────────────────────────────────────┤
│ ApplicationStatus          │ application                │ ✅ GET /candidate/ │
│                            │   └── job { title, desc }  │    applications/:id│
│                            │   └── company { name }     │                   │
│                            │   └── resume_url           │                   │
│                            │   └── cover_note           │                   │
│                            │   └── interview            │ ✅ included        │
│                            │         └── scheduled_at   │                   │
│                            │         └── meeting_link   │                   │
│                            │         └── round_type     │                   │
│                            │         └── interviewer    │ ❌ name not joined │
│                            │             (id only)      │                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ JobBoard                   │ jobs[]                     │ ✅ GET /public/jobs│
│                            │   └── title, location      │                   │
│                            │   └── experience_level     │                   │
│                            │   └── required_skills[]    │                   │
│                            │ authentication state       │ ✅ context         │
│                            │ company-scoped jobs (auth) │ ❌ not used        │
├─────────────────────────────────────────────────────────────────────────────┤
│ JobDetails                 │ job (scoped or public)     │ ✅ branched fetch  │
│                            │ "already applied" flag     │ ❌ not checked     │
├─────────────────────────────────────────────────────────────────────────────┤
│ ApplyJob                   │ job (title for display)    │ ❌ not fetched     │
│                            │ candidate.resume_url       │ ❌ not pre-filled  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Gap Analysis Report

### 7.1 Missing Features (Pages / Screens)

| ID | Missing Feature | Impact | Estimated Effort |
|----|----------------|--------|-----------------|
| G-01 | **Candidate Profile Page** (`/candidate/profile`): Name, email, phone, location, skills (editable), resume URL. No backend endpoint (`GET/PATCH /candidate/profile`) exists. | High — candidate has no identity management | Medium (backend + frontend) |
| G-02 | **Upcoming Interviews View**: A dedicated widget or page showing only applications where `status = 'interview'` with date/time prominently displayed. | High — interview awareness is critical | Small (frontend only if dashboard API extended) |
| G-03 | **Notification Centre**: In-app notifications for application status changes (applied → screening → interview etc.). Backend sends emails, but no in-app trail. | Medium | Large |
| G-04 | **Resume / File Upload**: Active Storage integration for PDF/DOCX uploads. Currently only URL text field. | High — major UX deficiency | Large (backend + frontend) |
| G-05 | **Saved / Bookmarked Jobs**: Ability to save a job posting for later. Requires `SavedJob` model on backend. | Medium | Medium |
| G-06 | **Withdraw Application**: `PATCH /candidate/applications/:id` with `status: 'withdrawn'`. Candidates must be able to retract applications. | High — basic ATS capability | Small (backend + frontend) |
| G-07 | **Feedback Summary for Candidate**: After interview completion, show a high-level outcome (not raw recruiter comments, but a sanitised outcome indicator). | Medium | Medium (backend + frontend) |
| G-08 | **Multiple Interview Rounds Visualisation**: Timeline / stepper showing round 1 (screening) → round 2 (technical) → round 3 (HR). Currently only one interview block shown. | Medium | Medium |
| G-09 | **Dashboard KPI Summary Cards**: Total Applications, In Progress, Interviews Scheduled, Offers Received as top-row metric tiles. | High | Small (frontend only) |
| G-10 | **Password Reset Flow**: Forgot-password link → email with reset token → new password form. Requires backend token model + mailer. | Medium | Large |

---

### 7.2 Broken / Incomplete Navigation

| ID | Issue | Location | Severity |
|----|-------|----------|----------|
| N-01 | After login, candidate is always sent to `/candidate/dashboard`. If they were mid-way through applying (`/candidate/apply/42`), that path is lost. No `redirect_to` or `from` state persisted before login redirect. | `CandidateLogin.jsx`, `CandidateProtectedRoute.jsx` | High |
| N-02 | `CandidateLayout.jsx` header shows "Job Board" and "My Applications" but no "Profile" link (because no profile page exists). This creates a dead end for account management. | `CandidateLayout.jsx` | High |
| N-03 | `ApplyJob.jsx` does not fetch the job details independently — it relies on navigation state or params. If a user lands directly at `/candidate/apply/42` (e.g., from a bookmarked URL), the job title is not displayed — only the jobId from URL params. | `ApplyJob.jsx` | Medium |
| N-04 | "Back" navigation in `ApplicationStatus.jsx` is a hardcoded `<Link to="/candidate/dashboard">` — it does not use browser history (`navigate(-1)`), so deep-link navigation breaks the back button mental model. | `ApplicationStatus.jsx` | Low |
| N-05 | `JobBoard.jsx` has no internal pagination or infinite scroll. Navigating to job detail and pressing "Back" always resets to page 1 of the job board (state is lost on unmount). | `JobBoard.jsx` | Medium |
| N-06 | When `CandidateAuthContext` session is stale (token expired mid-session), the `candidateApi` 401 interceptor fires `candidateAuthChange` custom event but `CandidateAuthContext` does not listen for this event — state is not cleared, and the user may see broken UI until they manually navigate. | `CandidateAuthContext.jsx`, `candidateApi.js` | Medium |

---

### 7.3 Redundant Steps

| ID | Issue | Recommendation |
|----|-------|----------------|
| R-01 | After `POST /candidate/signup`, the user is redirected to `/candidate/login` and must log in again manually. A modern ATS would auto-login after signup and redirect to the dashboard or job board. | Auto-login on successful signup in `useCandidateAuth`. |
| R-02 | The candidate must click "View Details" in the dashboard to see if an interview is scheduled. A basic "Interview on [date]" label on the dashboard card would eliminate this navigation step. | Extend `GET /candidate/dashboard` to include interview data per application. |
| R-03 | `JobDetails.jsx` duplicates the "Apply Now" button CTA that was already shown on the `JobBoard.jsx` card. This is fine UX-wise but the job fetch is repeated — once on `JobBoard` and again on `JobDetails` — for the same job object. With local state or React Router `state`, the object could be passed to avoid the second API call. | Pass job data via `navigate(path, { state: { job } })` from `JobBoard` to `JobDetails`. |

---

### 7.4 UX & Design Gaps

| ID | Issue | Impact |
|----|-------|--------|
| U-01 | No loading skeleton / placeholder for `CandidateDashboard` during the API call. The page shows a spinner but no layout hint of what's loading. | Low |
| U-02 | AI Score in the dashboard card is shown as a raw decimal (e.g., `0.87`). It should be displayed as `87%` with a visual bar/ring and a tooltip explaining the score. | Medium |
| U-03 | Status badges use text labels but the colour scheme is inconsistent with the recruiter-side `StatusBadge.jsx` component. Candidate-side uses inline `className` strings whereas recruiter-side uses a reusable component. The reusable `StatusBadge.jsx` is never imported in any candidate page. | Low |
| U-04 | `CandidateLayout.jsx` header does not show the currently logged-in candidate's name or initials — only a generic "Logout" button. The recruiter `UserProfileMenu` shows name/email; the candidate header should too. | Medium |
| U-05 | `ApplyJob.jsx` form has no live validation feedback (e.g., invalid URL format for `resume_url`). Errors are only shown after submission. | Medium |
| U-06 | No dark mode support for the candidate-facing UI (consistent with the spec, but worth noting as a future work item). | Low |
| U-07 | Mobile responsiveness: `CandidateLayout` and `JobBoard` have basic Tailwind classes but have not been tested for small-screen breakpoints. Filter sidebar in `JobBoard` collapses but does not become a drawer/modal on mobile. | Medium |

---

### 7.5 Backend Gaps

| ID | Issue | Impact | Required Work |
|----|-------|--------|--------------|
| B-01 | `GET /candidate/dashboard` does NOT include interview data in the response. The `CandidateApplicationsController#dashboard` action queries applications with `includes(:job, :candidate)` but not `includes(:interviews)`. Candidates cannot see their upcoming interviews without clicking into each application. | High | Add `includes(:interviews)` and serialize first upcoming interview per application in the dashboard response. |
| B-02 | `CandidateApplicationsController#show` returns `interview` (singular, first only). Multi-round interviews are not supported in the response. | Medium | Serialize `interviews` as an array ordered by `scheduled_at`. |
| B-03 | The `interview` object in the application show response includes `interviewer_id` but does NOT join the `User` record for the interviewer's name and email. | High | Add `includes(interviews: :interviewer)` and include `interviewer: { id, name, email }` in the response. |
| B-04 | No `GET /candidate/profile` or `PATCH /candidate/profile` endpoints exist. The recruiter equivalent (`ProfilesController`) is fully built, but there is no parallel for candidates. | High | Create `CandidateProfileController` or add actions to an existing candidate controller. |
| B-05 | No `PATCH /candidate/applications/:id` for status = `withdrawn`. Candidates cannot withdraw applications. | High | Add `update` action to `CandidateApplicationsController` allowing only the `withdrawn` status transition. |
| B-06 | `ApplicationProcessingJob` parses resume text from `candidate.resume_text` — but this field is never populated during signup or the apply flow (there is no text extraction from a URL). The `AiResumeService` calls `parse_resume_text` which reads `application.candidate.resume_text`. If nil, the AI score will be 0 or random. | Medium | Either integrate a URL-fetch + text extraction service, or require candidates to paste resume text at apply time. |
| B-07 | `CandidateNotificationJob` calls `CandidateMailer.application_status_changed` which is defined but the mail template (`app/views/candidate_mailer/application_status_changed.html.erb`) needs verification that it exists. ActionMailer will silently fail if the view is missing in development (no delivery). | Medium | Verify mailer views exist; add SMTP/LetterOpener config for development. |

---

## 8. Priority Matrix

The following matrix ranks all identified gaps by **Impact** (to the candidate experience) and **Effort** (engineering cost), plotted into four quadrants.

```
                        IMPACT
              Low ◄──────────────────────► High
           ┌──────────────────────────────────────┐
     Low   │  U-01, U-06,    │  G-02, G-09,       │
           │  N-04, R-03,    │  N-01, N-02,       │
  E        │  R-02, U-03     │  B-01, B-03,       │  ← Quick Wins
  F        │                 │  U-02, U-04        │
  F  ──────┼─────────────────┼────────────────────┤
  O        │  G-05, G-08,    │  G-01, G-06,       │
  R  High  │  G-10, B-07,    │  G-04, B-02,       │
  T        │  U-07           │  B-04, B-05,       │
           │                 │  G-03, N-03        │  ← Strategic
           └──────────────────────────────────────┘
```

### Immediate Actions (High Impact / Low Effort)

| # | Action | Who |
|---|--------|-----|
| 1 | Add interview data to `GET /candidate/dashboard` response | Backend |
| 2 | Resolve interviewer name in application show response | Backend |
| 3 | Show upcoming interview widget on Candidate Dashboard | Frontend |
| 4 | Add KPI summary cards to Candidate Dashboard | Frontend |
| 5 | Fix post-login redirect to preserve the intended destination | Frontend |
| 6 | Display candidate name/email in `CandidateLayout` header | Frontend |
| 7 | Replace raw AI score decimal with percentage + visual bar | Frontend |

### Short-Term Sprint (High Impact / Higher Effort)

| # | Action | Who |
|---|--------|-----|
| 1 | Build `GET/PATCH /candidate/profile` endpoints + Profile page | Backend + Frontend |
| 2 | Add `PATCH /candidate/applications/:id` (withdraw) | Backend + Frontend |
| 3 | Already-applied guard on Job Detail / Apply pages | Frontend (+ Backend join) |
| 4 | Pre-fill `resume_url` from candidate profile on Apply form | Frontend |
| 5 | Multi-round interview timeline / stepper in ApplicationStatus | Frontend (+ Backend array response) |

---

## 9. Recommendations & Next Steps

### 9.1 Candidate Profile System
The single most impactful missing feature is a **Candidate Profile** page. Every modern ATS gives job seekers a persistent profile. The recommended minimal profile contains:
- Display name, email (read-only), phone, location
- Skills (tag input)
- Resume URL (with future upgrade path to file upload via Active Storage)
- Profile completeness indicator (% complete, nudge to fill missing fields)
- Link to "My Applications" and "Browse Jobs"

**Backend:** Add `CandidateProfileController` with `GET /candidate/profile` and `PATCH /candidate/profile`. Reuse `CandidateAuthenticatable` concern for auth.  
**Frontend:** Add `/candidate/profile` route inside `CandidateProtectedRoute`. Add "Profile" nav item to `CandidateLayout` header. Add `useCandidateProfile.js` hook.

---

### 9.2 Dashboard Enhancement
The candidate dashboard should be redesigned with three zones:
1. **Top row — KPI tiles:** Total Applications · In Progress (screening/interview) · Interviews Scheduled · Offers
2. **Left column — Upcoming Interviews:** Next 3 interviews sorted by `scheduled_at`, with one-click "Add to Calendar"
3. **Right column — Recent Activity feed:** Last 5 status changes across all applications

This requires a backend change: `GET /candidate/dashboard` must include `interviews: [{ scheduled_at, meeting_link, round_type, interviewer: { name } }]` per application.

---

### 9.3 Application Lifecycle Completeness
Three lifecycle gaps need resolution as a unit:
1. **Withdraw Application:** `PATCH /candidate/applications/:id` → `{ status: 'withdrawn' }`. Only allowed when current status is `applied` or `screening`.
2. **Duplicate Guard:** Before rendering "Apply Now", the frontend should check if `applications.some(a => a.job_id === jobId)` and replace the CTA with "Applied ✓".
3. **Post-Offer Communication:** When status reaches `offer` or `hired`, show a dedicated banner on `ApplicationStatus` with congratulatory message + next steps (e.g. "Your recruiter will contact you within 2 business days").

---

### 9.4 Interview Experience Improvements
- Resolve interviewer name at the API level (eager-load User on Interview).
- Render multiple interview rounds as a vertical stepper (Screening → Technical → HR) with completion markers.
- Add "Add to Google Calendar" / "Download ICS" link using `scheduled_at` + `meeting_link`.
- Show a "Preparation Tips" section (static content) when interview is scheduled.

---

### 9.5 Navigation & Routing Fixes
Three quick engineering fixes with high UX return:
1. **Preserve intended destination before login redirect:** In `CandidateProtectedRoute`, save `location.pathname + location.search` to `sessionStorage` before redirecting to `/candidate/login`. In `CandidateLogin.jsx` (or `useCandidateAuth#login`), after successful login, read from `sessionStorage` and `navigate(savedPath || '/candidate/dashboard')`.
2. **Auto-login after signup:** In `useCandidateAuth#signup`, after a successful `201` response, immediately call the `login` function with the same credentials. Redirect to `/candidate/dashboard` or `/candidate/jobs`.
3. **Preserve job board state on back-navigation:** Use React Router `state` or a lightweight store (Zustand/Context) to cache the job list and active filters so navigating back from `JobDetails` does not reset the board.

---

### 9.6 Technical Debt Items
| Item | Priority |
|------|----------|
| Migrate candidate pages to use the shared `StatusBadge.jsx` component instead of inline className strings | Low |
| Add `candidateAuthChange` event listener inside `CandidateAuthContext` to sync state when `candidateApi` fires it on 401 | Medium |
| Add URL validation (regex) to `resume_url` field in `ApplyJob.jsx` | Low |
| Verify `CandidateMailer` views exist and configure ActionMailer delivery for development (LetterOpener gem) | Medium |
| Add loading skeleton components to `CandidateDashboard` and `JobBoard` (replace spinner with shimmer layout) | Low |

---

*End of Report — Candidate System Deep Analysis & Flow Mapping v1.0*

*Document covers: CandidateLogin.jsx · CandidateSignup.jsx · JobBoard.jsx · JobDetails.jsx · ApplyJob.jsx · CandidateDashboard.jsx · ApplicationStatus.jsx · CandidateLayout.jsx · CandidateProtectedRoute.jsx · CandidateAuthContext.jsx · useCandidateAuth.js · usePublicJobs.js · useCandidateApplications.js · candidateApi.js · candidate_auth_controller.rb · candidate_applications_controller.rb · candidate_jobs_controller.rb · public/jobs_controller.rb · candidate.rb · application.rb · interview.rb · feedback.rb · job.rb · db/schema.rb · application_processing_job.rb · candidate_notification_job.rb · candidate_mailer.rb · routes.rb*