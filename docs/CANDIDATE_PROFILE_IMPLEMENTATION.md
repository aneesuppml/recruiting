## 🟡 SITUATION

You are working on a full-stack **Recruiting AI Platform** consisting of:

* **Frontend:** React + Vite + Tailwind (ATS-style UI)
* **Backend:** Rails 7 API (JWT auth)
* **Architecture:**
  * Recruiter system (internal users)
  * Candidate system (external users, separate JWT)
* **Routing (Candidate Scoped):**

    ```
    /candidate/:candidateId/*
    ```

* **Existing Features:**
  * Candidate authentication
  * Job board + applications
  * Multi-step onboarding (4 steps)
  * Resume parsing + AI extraction
  * Candidate dashboard

* * *

### ⚠️ CURRENT LIMITATIONS

From system analysis

CANDIDATE_SYSTEM_ANALYSIS

:

* No candidate profile page
* Resume is only a URL (bad UX)
* No profile picture
* Extracted skills contain noise:

    ```
    ["https","drive","google","com","file","view"]
    ```

* No structured profile editing
* Onboarding does NOT support file uploads
* No proper candidate identity management UI

* * *

## 🔴 TASK

You must **upgrade the Candidate System** with the following:

### 🎯 CORE OBJECTIVES

1. **Add Profile Picture (optional)**
2. **Add Resume File Upload (required)**
    * PDF / DOC / DOCX
3. **Update Database + Backend + Frontend**
4. **Fix AI Skill Extraction Noise**
5. **Enhance Onboarding Flow**
6. **Build a Complete Profile Page UI**

    ```
    /candidate/:candidateId/profile
    ```

7. **Create Section-Based Dynamic UI System**

* * *

## 🟢 ACTIONS

### 🔹 ACTION 1 — DATABASE & STORAGE (CRITICAL)

#### Add file storage (Active Storage)

* Install Active Storage:
  * `rails active_storage:install`
  * migrate DB

#### Update Candidate model

* Add attachments:
  * `has_one_attached :profile_picture`
  * `has_one_attached :resume_file`

#### Migration updates

* Remove dependency on `resume_url` (deprecate gradually)
* Keep fallback for backward compatibility

* * *

### 🔹 ACTION 2 — BACKEND API UPDATES

#### Create new controller

Frontend file -

```
CandidateProfileController
```

#### Add endpoints

```
GET    /candidate/:id/profile
PATCH  /candidate/:id/profile
POST   /candidate/:id/upload_resume
POST   /candidate/:id/upload_profile_picture
```

* * *

#### API Responsibilities

**GET profile**

* Return:
  * basic info
  * profile picture URL
  * resume file URL
  * parsed resume data
  * preferences
  * skills
  * All the other important details of the candidate

* * *

**PATCH profile**

* Update:
  * name
  * phone
  * location
  * summary
  * links
  * preferences
  * skills

* * *

**POST upload resume**

* Accept file (PDF/DOC/DOCX)
* Store via Active Storage
* Trigger:

    ```
    ResumeParsingJob
    ```

* * *

**POST upload profile picture**

* Accept image
* Store via Active Storage

* * *

### 🔹 ACTION 3 — SKILL CLEANING (VERY IMPORTANT)

Fix this issue:

```
["React","Postgres","Docker","https","google","drive"]
```

#### Implement

Create service:

```
Don't create any new service - try to rectify in existing file itself, while fetching the data itself.
```

#### Logic

* Remove:
  * URLs
  * domains (google, drive, http, https)
  * file-related tokens
* Keep only:
  * valid tech keywords

#### Example

```JavaScript
INPUT:
["React","Postgres","https","google","drive"]

OUTPUT:
["React","Postgres"]
```

* * *

### 🔹 ACTION 4 — ONBOARDING FLOW UPDATE

Update Step 3 (Resume Step):

#### Add

* Resume Upload (required)
* Profile Picture Upload (optional)

#### UI

* Drag & drop upload
* File preview
* Upload progress
* Parsing loader

#### Backend integration

```
POST /candidate/:id/parse_resume
```

* * *

### 🔹 ACTION 5 — FRONTEND PROFILE PAGE

Create page:

```
/candidate/:candidateId/profile
```

* * *

### 🔹 ACTION 6 — UI ARCHITECTURE (SECTION-BASED)

#### Top Layout

```
[ Profile Header ]
[ Section Tabs ]
[ Dynamic Content Card ]
```

* * *

### 🔹 PROFILE HEADER (STATIC TOP)

* Profile picture
* Name
* Email
* Location
* Edit button

* * *

### 🔹 SECTION TABS (TOP NAV)

Tabs:

1. Contact
2. Professional Links
3. Resume & Summary
4. Preferences
5. Skills & Experience

* * *

### 🔹 DYNAMIC CONTENT AREA

Render based on selected tab:

* * *

#### 🧾 Contact Section

* Email
* Phone
* Location

* * *

#### 🔗 Professional Links

* LinkedIn
* GitHub
* Portfolio

* * *

#### 📄 Resume & Summary

* Resume file preview/download
* Upload new resume
* Summary editor

* * *

#### 🎯 Preferences

* Salary range
* Preferred role
* Preferred location

* * *

#### 🧠 Skills & Experience

* Skills (tag input)
* Experience list

* * *

### 🔹 ACTION 7 — CUSTOM HOOK

Create:

```
useCandidateProfile.js
```

Handles:

* fetchProfile
* updateProfile
* uploadResume
* uploadProfilePicture

* * *

### 🔹 ACTION 8 — SECURITY

* Validate:

    ```
    current_candidate.id == params[:id]
    ```

* Use ONLY `candidateApi`
* Protect route via:

    ```
    CandidateProtectedRoute
    ```

* * *

### 🔹 ACTION 9 — UX ENHANCEMENTS

* Skeleton loaders
* Toast notifications
* File upload progress
* Empty states
* Inline editing
* Responsive layout

* * *

## 🔵 RESULT

The final system should deliver:

* * *

### 🎯 1. COMPLETE PROFILE SYSTEM

* Candidate can:
  * Upload profile picture
  * Upload resume (file, not URL)
  * Edit full profile
  * View AI insights

* * *

### 🎯 2. CLEAN AI DATA

* Skills are:
  * Accurate
  * Clean
  * Relevant
* No noise like:

    ```
    https, google, drive
    ```

* * *

### 🎯 3. MODERN ATS UI

* Section-based navigation
* Dynamic card rendering
* Clean SaaS design (as per spec

    Pasted markdown

    )

* * *

### 🎯 4. IMPROVED ONBOARDING

* Resume upload integrated
* Profile picture supported
* Better AI parsing

* * *

### 🎯 5. SCALABLE ARCHITECTURE

* Clean separation:
  * Profile APIs
  * File uploads
  * AI parsing
* Reusable hooks + components

* * *
