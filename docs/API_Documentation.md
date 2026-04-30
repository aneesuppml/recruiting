# HR Recruitment Management System — API Documentation

> **Base URL:** `https://your-domain.com/api`
> **Auth:** All protected routes require `Authorization: Bearer <access_token>` header unless marked `[PUBLIC]`
> **Content-Type:** `application/json` for all requests unless noted otherwise

---

## Standard Response Envelope

Every API response follows this wrapper:

```json
// Success
{
  "success": true,
  "message": "Human readable message",
  "data": { }
}

// Error
{
  "success": false,
  "message": "Error description",
  "errors": [ ]
}

// Paginated
{
  "success": true,
  "data": [ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## Standard HTTP Status Codes Used

| Code | Meaning |
|---|---|
| `200` | OK — successful GET / PATCH |
| `201` | Created — successful POST |
| `204` | No Content — successful DELETE |
| `400` | Bad Request — validation error |
| `401` | Unauthorized — missing or invalid token |
| `403` | Forbidden — valid token but insufficient role |
| `404` | Not Found |
| `409` | Conflict — duplicate resource |
| `422` | Unprocessable Entity — business rule violation |
| `500` | Internal Server Error |

---

---

# MODULE 1 — AUTHENTICATION

---

### `POST /auth/signup` — [PUBLIC]

Register a new user. Role in body determines candidate or company admin flow.

**Request**
```json
{
  "name": "Gautham Kumar",
  "email": "gautham@example.com",
  "password": "Str0ng@Pass",
  "role": "candidate"
}
```

> `role` accepts: `"candidate"` or `"company"`

**Response `201`**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "id": 1,
    "name": "Gautham Kumar",
    "email": "gautham@example.com",
    "role": "candidate",
    "emailVerified": false
  }
}
```

**Error `409`** — Email already registered
```json
{
  "success": false,
  "message": "An account with this email already exists."
}
```

---

### `POST /auth/login` — [PUBLIC]

Login for all user types — candidates, recruiters, interviewers, admins.

**Request**
```json
{
  "email": "gautham@example.com",
  "password": "Str0ng@Pass"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Gautham Kumar",
      "email": "gautham@example.com",
      "role": "candidate",
      "companyId": null,
      "emailVerified": true
    }
  }
}
```

**Error `401`** — Invalid credentials
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

### `POST /auth/google` — [PUBLIC]

Exchange Google OAuth token for system access token.

**Request**
```json
{
  "idToken": "google_oauth_id_token_here",
  "role": "candidate"
}
```

> `role` required only on first-time signup via Google. Ignored on subsequent logins.

**Response `200`**
```json
{
  "success": true,
  "message": "Google authentication successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 2,
      "name": "Gautham Kumar",
      "email": "gautham@gmail.com",
      "role": "candidate",
      "companyId": null,
      "isNewUser": false
    }
  }
}
```

---

### `GET /auth/me` — [PROTECTED]

Returns the current authenticated user's identity. Used for frontend bootstrapping after login.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Gautham Kumar",
    "email": "gautham@example.com",
    "role": "recruiter",
    "companyId": 5,
    "emailVerified": true
  }
}
```

---

### `GET /auth/verify-email?token=` — [PUBLIC]

Verify email address using token sent in the verification email.

**Query Params**
| Param | Type | Required |
|---|---|---|
| `token` | string | yes |

**Response `200`**
```json
{
  "success": true,
  "message": "Email verified successfully."
}
```

**Error `400`** — Token expired or invalid
```json
{
  "success": false,
  "message": "Verification token is invalid or has expired."
}
```

---

### `POST /auth/resend-verification` — [PROTECTED]

Resend email verification link.

**Request** — No body required. Token extracted from auth header.

**Response `200`**
```json
{
  "success": true,
  "message": "Verification email resent successfully."
}
```

---

### `POST /auth/forgot-password` — [PUBLIC]

Initiate password reset. Sends reset link to email.

**Request**
```json
{
  "email": "gautham@example.com"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Password reset link sent to your email."
}
```

---

### `POST /auth/reset-password` — [PUBLIC]

Set new password using reset token from email.

**Request**
```json
{
  "token": "reset_token_from_email",
  "password": "NewStr0ng@Pass"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Password reset successful. Please login."
}
```

---

### `POST /auth/refresh` — [PUBLIC]

Exchange refresh token for new access token.

**Request**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response `200`**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### `POST /auth/logout` — [PROTECTED]

Invalidate refresh token and end session.

**Request** — No body required.

**Response `200`**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

### `POST /auth/register/invite?token=` — [PUBLIC]

Complete registration from an invite link. Token comes from the email invitation.

**Query Params**
| Param | Type | Required |
|---|---|---|
| `token` | string | yes |

**Request**
```json
{
  "name": "Arun Selvan",
  "password": "Str0ng@Pass"
}
```

**Response `201`**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 8,
      "name": "Arun Selvan",
      "email": "arun@company.com",
      "role": "recruiter",
      "companyId": 5
    }
  }
}
```

---

---

# MODULE 2 — SUPER ADMIN

> **Role Required:** `super_admin`

---

### `GET /admin/companies` — [PROTECTED]

List all registered companies with optional status filter.

**Query Params**
| Param | Type | Default | Values |
|---|---|---|---|
| `status` | string | all | `pending`, `active`, `rejected` |
| `page` | number | 1 | |
| `limit` | number | 10 | |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "TechCorp Solutions",
      "domain": "techcorp.com",
      "industry": "Technology",
      "companySize": "51-200",
      "status": "pending",
      "contactEmail": "admin@techcorp.com",
      "city": "Chennai",
      "country": "India",
      "adminUser": {
        "id": 3,
        "name": "Ramesh Kumar",
        "email": "ramesh@techcorp.com"
      },
      "createdAt": "2025-04-20T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

### `GET /admin/companies/:id` — [PROTECTED]

Get full details of a specific company.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "TechCorp Solutions",
    "domain": "techcorp.com",
    "industry": "Technology",
    "companySize": "51-200",
    "addressLine1": "123 Anna Salai",
    "addressLine2": null,
    "city": "Chennai",
    "state": "Tamil Nadu",
    "country": "India",
    "postalCode": "600001",
    "contactEmail": "admin@techcorp.com",
    "contactPhone": "+91 98765 43210",
    "status": "pending",
    "active": false,
    "adminUser": {
      "id": 3,
      "name": "Ramesh Kumar",
      "email": "ramesh@techcorp.com"
    },
    "createdAt": "2025-04-20T10:00:00.000Z",
    "updatedAt": "2025-04-20T10:00:00.000Z"
  }
}
```

---

### `PATCH /admin/companies/:id/approve` — [PROTECTED]

Approve a pending company. Sets `status` to `active` and `active` to `true`.

**Request** — No body required.

**Response `200`**
```json
{
  "success": true,
  "message": "Company approved successfully.",
  "data": {
    "id": 1,
    "name": "TechCorp Solutions",
    "status": "active",
    "active": true
  }
}
```

---

### `PATCH /admin/companies/:id/reject` — [PROTECTED]

Reject a pending company with a reason.

**Request**
```json
{
  "reason": "Incomplete company information provided."
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Company rejected.",
  "data": {
    "id": 1,
    "name": "TechCorp Solutions",
    "status": "rejected",
    "active": false
  }
}
```

---

### `GET /admin/stats` — [PROTECTED]

Summary statistics for super admin dashboard.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "total": 42,
    "pending": 7,
    "active": 30,
    "rejected": 5
  }
}
```

---

---

# MODULE 3 — COMPANY

> **Role Required:** `admin` (unless specified)

---

### `GET /companies/me/status` — [PROTECTED]

Check the approval status of the authenticated admin's company. Primarily used post-registration to poll for approval.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "companyId": 5,
    "name": "TechCorp Solutions",
    "status": "pending",
    "active": false
  }
}
```

---

### `GET /companies/me/dashboard` — [PROTECTED]

Company dashboard summary with key metrics.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": 5,
      "name": "TechCorp Solutions",
      "status": "active"
    },
    "stats": {
      "totalJobs": 8,
      "activeJobs": 5,
      "totalApplications": 134,
      "pendingInterviews": 12,
      "totalUsers": 6
    }
  }
}
```

---

### `GET /companies/me/profile` — [PROTECTED]

Get full company profile details.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 5,
    "name": "TechCorp Solutions",
    "domain": "techcorp.com",
    "industry": "Technology",
    "companySize": "51-200",
    "addressLine1": "123 Anna Salai",
    "addressLine2": null,
    "city": "Chennai",
    "state": "Tamil Nadu",
    "country": "India",
    "postalCode": "600001",
    "contactEmail": "admin@techcorp.com",
    "contactPhone": "+91 98765 43210",
    "status": "active",
    "active": true,
    "adminUserId": 3,
    "createdAt": "2025-04-01T08:00:00.000Z",
    "updatedAt": "2025-04-15T10:00:00.000Z"
  }
}
```

---

### `PATCH /companies/me/profile` — [PROTECTED]

Update company profile. Covers both wizard step 1 (basic info) and step 2 (address/contact). All fields optional — send only what changed.

**Request**
```json
{
  "name": "TechCorp Solutions Pvt Ltd",
  "domain": "techcorpsolutions.com",
  "industry": "Technology",
  "companySize": "201-500",
  "addressLine1": "456 Mount Road",
  "addressLine2": "Floor 3",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "country": "India",
  "postalCode": "600006",
  "contactEmail": "contact@techcorpsolutions.com",
  "contactPhone": "+91 98765 00000"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Company profile updated.",
  "data": {
    "id": 5,
    "name": "TechCorp Solutions Pvt Ltd",
    "domain": "techcorpsolutions.com",
    "updatedAt": "2025-04-30T09:00:00.000Z"
  }
}
```

---

### `PATCH /companies/me/settings` — [PROTECTED]

Update company-level settings (separate from profile fields).

**Request**
```json
{
  "notificationsEnabled": true,
  "defaultPipelineStage": "applied"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Settings updated."
}
```

---

### `POST /companies/me/invitations` — [PROTECTED]

Send an invitation email to a new recruiter or interviewer.

**Request**
```json
{
  "email": "newhire@techcorp.com",
  "role": "recruiter"
}
```

> `role` accepts: `"recruiter"` or `"interviewer"`

**Response `201`**
```json
{
  "success": true,
  "message": "Invitation sent to newhire@techcorp.com.",
  "data": {
    "id": 12,
    "email": "newhire@techcorp.com",
    "role": "recruiter",
    "status": "pending",
    "expiresAt": "2025-05-07T09:00:00.000Z",
    "createdAt": "2025-04-30T09:00:00.000Z"
  }
}
```

---

### `GET /companies/me/invitations` — [PROTECTED]

List all pending invitations for the company.

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 12,
      "email": "newhire@techcorp.com",
      "role": "recruiter",
      "status": "pending",
      "expiresAt": "2025-05-07T09:00:00.000Z",
      "createdAt": "2025-04-30T09:00:00.000Z"
    }
  ]
}
```

---

### `DELETE /companies/me/invitations/:id` — [PROTECTED]

Cancel a pending invitation before it is accepted.

**Response `204`** — No content.

---

### `POST /companies/me/invitations/bulk` — [PROTECTED]

Send multiple invitations at once.

**Request**
```json
{
  "invitations": [
    { "email": "recruiter1@techcorp.com", "role": "recruiter" },
    { "email": "interviewer1@techcorp.com", "role": "interviewer" }
  ]
}
```

**Response `201`**
```json
{
  "success": true,
  "message": "2 invitations sent.",
  "data": {
    "sent": ["recruiter1@techcorp.com", "interviewer1@techcorp.com"],
    "failed": []
  }
}
```

---

### `GET /companies/me/users` — [PROTECTED]

List all users (recruiters & interviewers) in the company.

**Query Params**
| Param | Type | Values |
|---|---|---|
| `role` | string | `recruiter`, `interviewer` |
| `active` | boolean | `true`, `false` |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 8,
      "name": "Arun Selvan",
      "email": "arun@techcorp.com",
      "role": "recruiter",
      "active": true,
      "createdAt": "2025-04-10T08:00:00.000Z"
    },
    {
      "id": 9,
      "name": "Priya Nair",
      "email": "priya@techcorp.com",
      "role": "interviewer",
      "active": true,
      "createdAt": "2025-04-12T08:00:00.000Z"
    }
  ]
}
```

---

### `GET /companies/me/users/:userId` — [PROTECTED]

Get a single user's details.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 8,
    "name": "Arun Selvan",
    "email": "arun@techcorp.com",
    "role": "recruiter",
    "companyId": 5,
    "active": true,
    "createdAt": "2025-04-10T08:00:00.000Z"
  }
}
```

---

### `PATCH /companies/me/users/:userId` — [PROTECTED]

Edit a user's details within the company.

**Request**
```json
{
  "name": "Arun Kumar Selvan"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "User updated.",
  "data": {
    "id": 8,
    "name": "Arun Kumar Selvan",
    "email": "arun@techcorp.com",
    "role": "recruiter"
  }
}
```

---

### `PATCH /companies/me/users/:userId/deactivate` — [PROTECTED]

Deactivate a user — they can no longer log in.

**Request** — No body required.

**Response `200`**
```json
{
  "success": true,
  "message": "User deactivated.",
  "data": {
    "id": 8,
    "active": false
  }
}
```

---

### `DELETE /companies/me/users/:userId` — [PROTECTED]

Permanently remove a user from the company.

**Response `204`** — No content.

---

---

# MODULE 4 — JOB MANAGEMENT

> **Role Required:** `recruiter` or `admin` for write operations. Authenticated `candidate` for read.

---

### `POST /jobs` — [PROTECTED]

Create a new job posting. Starts in `draft` status.

**Request**
```json
{
  "title": "Senior Backend Engineer",
  "description": "We are looking for a Node.js expert...",
  "department": "Engineering",
  "location": "Chennai, India",
  "experienceLevel": "senior",
  "requiredSkills": ["Node.js", "PostgreSQL", "Docker"],
  "salaryMin": 1200000,
  "salaryMax": 1800000,
  "deadline": "2025-06-30T00:00:00.000Z"
}
```

**Response `201`**
```json
{
  "success": true,
  "message": "Job created as draft.",
  "data": {
    "id": 21,
    "title": "Senior Backend Engineer",
    "status": "draft",
    "companyId": 5,
    "createdById": 8,
    "createdAt": "2025-04-30T10:00:00.000Z"
  }
}
```

---

### `GET /jobs` — [PROTECTED]

List jobs. Context-aware: recruiters see all company jobs; candidates see only `published` jobs.

**Query Params**
| Param | Type | Description |
|---|---|---|
| `status` | string | `draft`, `published`, `closed` |
| `department` | string | Filter by department |
| `location` | string | Filter by location |
| `experienceLevel` | string | `entry`, `mid`, `senior` |
| `skills` | string | Comma-separated skill tags |
| `search` | string | Full-text search on title |
| `page` | number | Default: 1 |
| `limit` | number | Default: 10 |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 21,
      "title": "Senior Backend Engineer",
      "department": "Engineering",
      "location": "Chennai, India",
      "experienceLevel": "senior",
      "requiredSkills": ["Node.js", "PostgreSQL", "Docker"],
      "status": "published",
      "applicantCount": 14,
      "deadline": "2025-06-30T00:00:00.000Z",
      "company": {
        "id": 5,
        "name": "TechCorp Solutions"
      },
      "createdAt": "2025-04-30T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 8,
    "totalPages": 1
  }
}
```

---

### `GET /jobs/:id` — [PROTECTED]

Get full details of a single job.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 21,
    "title": "Senior Backend Engineer",
    "description": "We are looking for a Node.js expert...",
    "department": "Engineering",
    "location": "Chennai, India",
    "experienceLevel": "senior",
    "requiredSkills": ["Node.js", "PostgreSQL", "Docker"],
    "status": "published",
    "applicantCount": 14,
    "deadline": "2025-06-30T00:00:00.000Z",
    "company": {
      "id": 5,
      "name": "TechCorp Solutions",
      "industry": "Technology",
      "city": "Chennai"
    },
    "createdBy": {
      "id": 8,
      "name": "Arun Selvan"
    },
    "createdAt": "2025-04-30T10:00:00.000Z",
    "updatedAt": "2025-04-30T10:00:00.000Z"
  }
}
```

---

### `PATCH /jobs/:id` — [PROTECTED]

Update job fields. All fields optional.

**Request**
```json
{
  "title": "Lead Backend Engineer",
  "description": "Updated description...",
  "requiredSkills": ["Node.js", "PostgreSQL", "Docker", "Redis"],
  "deadline": "2025-07-15T00:00:00.000Z"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Job updated.",
  "data": {
    "id": 21,
    "title": "Lead Backend Engineer",
    "updatedAt": "2025-04-30T11:00:00.000Z"
  }
}
```

---

### `PATCH /jobs/:id/status` — [PROTECTED]

Change job publication status.

**Request**
```json
{
  "status": "published"
}
```

> `status` accepts: `"draft"`, `"published"`, `"closed"`

**Response `200`**
```json
{
  "success": true,
  "message": "Job status updated to published.",
  "data": {
    "id": 21,
    "status": "published",
    "updatedAt": "2025-04-30T11:30:00.000Z"
  }
}
```

---

### `DELETE /jobs/:id` — [PROTECTED]

Delete a job posting.

**Response `204`** — No content.

---

### `GET /jobs/:id/applicants/count` — [PROTECTED]

Quick applicant count for a job — used in job cards without loading full pipeline.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "jobId": 21,
    "applicantCount": 14
  }
}
```

---

---

# MODULE 5 — CANDIDATE

> **Role Required:** `candidate`

---

### `GET /candidate/me/profile` — [PROTECTED]

Get the authenticated candidate's full profile.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 15,
    "name": "Gautham Kumar",
    "email": "gautham@example.com",
    "phone": "+91 98765 43210",
    "location": "Chennai, India",
    "resumeUrl": "https://storage.example.com/resumes/gautham_cv.pdf",
    "linkedinUrl": "https://linkedin.com/in/gautham",
    "githubUrl": "https://github.com/gautham",
    "portfolioUrl": "https://gautham.dev",
    "summary": "Full-stack developer with 4 years of experience...",
    "skills": ["React", "Node.js", "PostgreSQL"],
    "experience": [
      {
        "company": "StartupXYZ",
        "role": "Backend Developer",
        "from": "2022-01",
        "to": "2024-03",
        "description": "Built REST APIs using Node.js..."
      }
    ],
    "preferences": {
      "preferredRole": "Backend Engineer",
      "preferredLocation": "Chennai",
      "salaryMin": 800000,
      "salaryMax": 1200000
    },
    "status": "new",
    "currentStep": 4,
    "onboardingCompleted": true,
    "profileCompletion": 85,
    "profileStrengthScore": 78.5,
    "createdAt": "2025-04-01T08:00:00.000Z",
    "updatedAt": "2025-04-28T14:00:00.000Z"
  }
}
```

---

### `PATCH /candidate/me/profile/step/1` — [PROTECTED]

Save onboarding wizard step 1 — personal info & contact.

**Request**
```json
{
  "name": "Gautham Kumar",
  "phone": "+91 98765 43210",
  "location": "Chennai, India"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Step 1 saved.",
  "data": {
    "currentStep": 2,
    "profileCompletion": 25
  }
}
```

---

### `PATCH /candidate/me/profile/step/2` — [PROTECTED]

Save onboarding wizard step 2 — professional links.

**Request**
```json
{
  "linkedinUrl": "https://linkedin.com/in/gautham",
  "githubUrl": "https://github.com/gautham",
  "portfolioUrl": "https://gautham.dev"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Step 2 saved.",
  "data": {
    "currentStep": 3,
    "profileCompletion": 50
  }
}
```

---

### `PATCH /candidate/me/profile/step/3` — [PROTECTED]

Save onboarding wizard step 3 — skills & preferences.

**Request**
```json
{
  "skills": ["React", "Node.js", "PostgreSQL"],
  "preferences": {
    "preferredRole": "Backend Engineer",
    "preferredLocation": "Chennai",
    "salaryMin": 800000,
    "salaryMax": 1200000
  }
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Step 3 saved.",
  "data": {
    "currentStep": 4,
    "profileCompletion": 75
  }
}
```

---

### `PATCH /candidate/me/profile/step/4` — [PROTECTED]

Save onboarding wizard step 4 — professional summary. Marks onboarding as complete.

**Request**
```json
{
  "summary": "Full-stack developer with 4 years of experience in Node.js and React, passionate about building scalable systems."
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Profile setup complete.",
  "data": {
    "currentStep": 4,
    "onboardingCompleted": true,
    "profileCompletion": 90
  }
}
```

---

### `PATCH /candidate/me/profile` — [PROTECTED]

Update any profile section after wizard completion. All fields optional.

**Request**
```json
{
  "phone": "+91 91234 56789",
  "skills": ["React", "Node.js", "PostgreSQL", "Redis"],
  "summary": "Updated professional summary...",
  "experience": [
    {
      "company": "StartupXYZ",
      "role": "Senior Backend Developer",
      "from": "2022-01",
      "to": "2024-03",
      "description": "Led the backend team..."
    }
  ]
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Profile updated.",
  "data": {
    "profileCompletion": 92,
    "profileStrengthScore": 81.0,
    "updatedAt": "2025-04-30T12:00:00.000Z"
  }
}
```

---

### `POST /candidate/me/resume` — [PROTECTED]

Upload or replace resume. Multipart form data.

**Request** — `Content-Type: multipart/form-data`
```
file: <PDF file, max 5MB>
```

**Response `200`**
```json
{
  "success": true,
  "message": "Resume uploaded successfully.",
  "data": {
    "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf",
    "filename": "gautham_cv_v2.pdf",
    "uploadedAt": "2025-04-30T12:05:00.000Z"
  }
}
```

---

### `DELETE /candidate/me/resume` — [PROTECTED]

Delete the current resume.

**Response `200`**
```json
{
  "success": true,
  "message": "Resume deleted."
}
```

---

### `GET /candidate/me/profile/completion` — [PROTECTED]

Get profile completion status and what's missing.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "percentage": 85,
    "completed": ["personalInfo", "professionalLinks", "skills", "summary"],
    "missing": ["resume", "experience"],
    "canApply": false
  }
}
```

---

### `GET /candidate/me/dashboard` — [PROTECTED]

Candidate dashboard summary.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "profileCompletion": 85,
    "onboardingCompleted": true,
    "stats": {
      "totalApplications": 6,
      "activeApplications": 4,
      "interviewsScheduled": 2,
      "offersReceived": 0
    },
    "recentApplications": [
      {
        "id": 33,
        "jobTitle": "Senior Backend Engineer",
        "company": "TechCorp Solutions",
        "status": "interview",
        "appliedAt": "2025-04-20T10:00:00.000Z"
      }
    ]
  }
}
```

---

### `POST /applications` — [PROTECTED]

Apply to a job.

**Request**
```json
{
  "jobId": 21,
  "coverNote": "I am very interested in this role because..."
}
```

**Response `201`**
```json
{
  "success": true,
  "message": "Application submitted successfully.",
  "data": {
    "id": 33,
    "jobId": 21,
    "candidateId": 15,
    "status": "applied",
    "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf",
    "appliedAt": "2025-04-30T12:10:00.000Z"
  }
}
```

**Error `409`** — Already applied
```json
{
  "success": false,
  "message": "You have already applied for this job."
}
```

**Error `422`** — Profile incomplete
```json
{
  "success": false,
  "message": "Complete your profile before applying.",
  "data": {
    "missing": ["resume"]
  }
}
```

---

### `GET /candidate/me/applications` — [PROTECTED]

List all applications submitted by the candidate.

**Query Params**
| Param | Type | Values |
|---|---|---|
| `status` | string | `applied`, `screening`, `interview`, `offer`, `rejected` |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 33,
      "job": {
        "id": 21,
        "title": "Senior Backend Engineer",
        "company": "TechCorp Solutions",
        "location": "Chennai, India"
      },
      "status": "interview",
      "appliedAt": "2025-04-20T10:00:00.000Z",
      "updatedAt": "2025-04-25T09:00:00.000Z"
    }
  ]
}
```

---

### `GET /candidate/me/applications/:id` — [PROTECTED]

Get a single application detail with current pipeline stage.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 33,
    "job": {
      "id": 21,
      "title": "Senior Backend Engineer",
      "department": "Engineering",
      "company": "TechCorp Solutions"
    },
    "status": "interview",
    "coverNote": "I am very interested in this role because...",
    "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf",
    "aiScore": 82.5,
    "appliedAt": "2025-04-20T10:00:00.000Z",
    "upcomingInterview": {
      "id": 7,
      "roundType": "technical",
      "scheduledAt": "2025-05-05T11:00:00.000Z",
      "meetingLink": "https://meet.google.com/abc-defg-hij"
    }
  }
}
```

---

### `PATCH /candidate/me/applications/:id/withdraw` — [PROTECTED]

Withdraw an application.

**Request** — No body required.

**Response `200`**
```json
{
  "success": true,
  "message": "Application withdrawn.",
  "data": {
    "id": 33,
    "status": "withdrawn"
  }
}
```

---

### `GET /candidate/me/interviews` — [PROTECTED]

List all interviews scheduled for the candidate.

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 7,
      "roundType": "technical",
      "scheduledAt": "2025-05-05T11:00:00.000Z",
      "status": "scheduled",
      "meetingLink": "https://meet.google.com/abc-defg-hij",
      "job": {
        "id": 21,
        "title": "Senior Backend Engineer",
        "company": "TechCorp Solutions"
      }
    }
  ]
}
```

---

---

# MODULE 6 — PIPELINE

> **Role Required:** `recruiter` or `admin`

---

### `GET /jobs/:jobId/pipeline` — [PROTECTED]

Get the full Kanban board for a job — applications grouped by pipeline stage.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "jobId": 21,
    "jobTitle": "Senior Backend Engineer",
    "stages": {
      "applied": [
        {
          "applicationId": 33,
          "candidateId": 15,
          "candidateName": "Gautham Kumar",
          "candidateEmail": "gautham@example.com",
          "skills": ["React", "Node.js"],
          "aiScore": 82.5,
          "appliedAt": "2025-04-20T10:00:00.000Z",
          "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf"
        }
      ],
      "screening": [],
      "shortlisted": [],
      "interview_1": [],
      "interview_2": [],
      "offer": [],
      "hired": [],
      "rejected": []
    }
  }
}
```

---

### `GET /jobs/:jobId/pipeline/summary` — [PROTECTED]

Candidate count per stage for a job — lightweight view for the pipeline header.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "jobId": 21,
    "total": 14,
    "stages": {
      "applied": 5,
      "screening": 3,
      "shortlisted": 2,
      "interview_1": 2,
      "interview_2": 1,
      "offer": 1,
      "hired": 0,
      "rejected": 2
    }
  }
}
```

---

### `GET /jobs/:jobId/pipeline/candidates` — [PROTECTED]

Flat filterable candidate list for a job — alternative to Kanban view.

**Query Params**
| Param | Type | Description |
|---|---|---|
| `stage` | string | Filter by pipeline stage |
| `skills` | string | Comma-separated skill tags |
| `experienceLevel` | string | `entry`, `mid`, `senior` |
| `page` | number | Default: 1 |
| `limit` | number | Default: 20 |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "applicationId": 33,
      "candidateId": 15,
      "candidateName": "Gautham Kumar",
      "stage": "screening",
      "skills": ["React", "Node.js"],
      "aiScore": 82.5,
      "appliedAt": "2025-04-20T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 14,
    "totalPages": 1
  }
}
```

---

### `PATCH /applications/:id/stage` — [PROTECTED]

Move a candidate to a different pipeline stage.

**Request**
```json
{
  "stage": "shortlisted",
  "note": "Strong profile, moving to shortlist."
}
```

> `stage` accepts: `"applied"`, `"screening"`, `"shortlisted"`, `"interview_1"`, `"interview_2"`, `"offer"`, `"hired"`, `"rejected"`

**Response `200`**
```json
{
  "success": true,
  "message": "Candidate moved to shortlisted.",
  "data": {
    "applicationId": 33,
    "previousStage": "screening",
    "currentStage": "shortlisted",
    "updatedAt": "2025-04-30T14:00:00.000Z"
  }
}
```

---

### `PATCH /applications/:id/reject` — [PROTECTED]

Reject a candidate with a reason.

**Request**
```json
{
  "reason": "Does not meet the required experience level."
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Candidate rejected.",
  "data": {
    "applicationId": 33,
    "status": "rejected"
  }
}
```

---

### `POST /applications/bulk-move` — [PROTECTED]

Move multiple candidates to a stage at once.

**Request**
```json
{
  "applicationIds": [33, 34, 35],
  "stage": "screening"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "3 candidates moved to screening.",
  "data": {
    "moved": [33, 34, 35],
    "failed": []
  }
}
```

---

### `GET /applications/:id/history` — [PROTECTED]

Full stage transition audit trail for an application.

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "fromStage": null,
      "toStage": "applied",
      "note": "Application submitted.",
      "changedBy": null,
      "changedAt": "2025-04-20T10:00:00.000Z"
    },
    {
      "id": 2,
      "fromStage": "applied",
      "toStage": "screening",
      "note": "Good profile, moving to screening.",
      "changedBy": { "id": 8, "name": "Arun Selvan" },
      "changedAt": "2025-04-22T09:00:00.000Z"
    }
  ]
}
```

---

### `GET /applications/:id/resume` — [PROTECTED]

Get the resume snapshot attached to a specific application.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "applicationId": 33,
    "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf",
    "filename": "gautham_cv_v2.pdf"
  }
}
```

---

### `GET /applications/:id/feedback-summary` — [PROTECTED]

All interview feedback for this application — used by recruiter before final hire/reject decision.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "applicationId": 33,
    "candidateName": "Gautham Kumar",
    "jobTitle": "Senior Backend Engineer",
    "feedbacks": [
      {
        "interviewId": 7,
        "roundType": "technical",
        "scheduledAt": "2025-05-05T11:00:00.000Z",
        "interviewer": { "id": 9, "name": "Priya Nair" },
        "rating": 4,
        "strengths": "Strong problem-solving. Clean code.",
        "weaknesses": "Needs improvement in system design.",
        "recommendation": "hire",
        "submittedAt": "2025-05-05T13:00:00.000Z"
      }
    ],
    "averageRating": 4.0,
    "overallRecommendation": "hire"
  }
}
```

---

---

# MODULE 7 — INTERVIEW MANAGEMENT

---

### `POST /interviews` — [PROTECTED — recruiter/admin]

Schedule an interview for a candidate application.

**Request**
```json
{
  "applicationId": 33,
  "interviewerId": 9,
  "roundType": "technical",
  "scheduledAt": "2025-05-05T11:00:00.000Z",
  "meetingLink": "https://meet.google.com/abc-defg-hij"
}
```

> `roundType` accepts: `"phone"`, `"screening"`, `"technical"`, `"behavioral"`, `"hr"`, `"final"`

**Response `201`**
```json
{
  "success": true,
  "message": "Interview scheduled.",
  "data": {
    "id": 7,
    "applicationId": 33,
    "interviewerId": 9,
    "roundType": "technical",
    "scheduledAt": "2025-05-05T11:00:00.000Z",
    "status": "scheduled",
    "meetingLink": "https://meet.google.com/abc-defg-hij",
    "createdAt": "2025-04-30T15:00:00.000Z"
  }
}
```

---

### `GET /interviews/:id` — [PROTECTED]

Get full interview details. Accessible by recruiter, interviewer, and candidate involved.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 7,
    "roundType": "technical",
    "scheduledAt": "2025-05-05T11:00:00.000Z",
    "status": "scheduled",
    "meetingLink": "https://meet.google.com/abc-defg-hij",
    "interviewer": {
      "id": 9,
      "name": "Priya Nair",
      "email": "priya@techcorp.com"
    },
    "application": {
      "id": 33,
      "jobTitle": "Senior Backend Engineer",
      "candidateName": "Gautham Kumar"
    },
    "createdAt": "2025-04-30T15:00:00.000Z"
  }
}
```

---

### `PATCH /interviews/:id` — [PROTECTED — recruiter/admin]

Reschedule an interview — update time or meeting link.

**Request**
```json
{
  "scheduledAt": "2025-05-07T14:00:00.000Z",
  "meetingLink": "https://meet.google.com/new-link-xyz"
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Interview rescheduled.",
  "data": {
    "id": 7,
    "scheduledAt": "2025-05-07T14:00:00.000Z",
    "updatedAt": "2025-04-30T16:00:00.000Z"
  }
}
```

---

### `PATCH /interviews/:id/cancel` — [PROTECTED — recruiter/admin]

Cancel a scheduled interview. Keeps the record with `cancelled` status for audit trail.

**Request**
```json
{
  "reason": "Role has been filled internally."
}
```

**Response `200`**
```json
{
  "success": true,
  "message": "Interview cancelled.",
  "data": {
    "id": 7,
    "status": "cancelled"
  }
}
```

---

### `PATCH /interviews/:id/complete` — [PROTECTED — interviewer]

Mark interview as completed before submitting feedback.

**Request** — No body required.

**Response `200`**
```json
{
  "success": true,
  "message": "Interview marked as completed.",
  "data": {
    "id": 7,
    "status": "completed"
  }
}
```

---

### `GET /applications/:id/interviews` — [PROTECTED — recruiter/admin]

Interview timeline for a specific application — all rounds in order.

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 6,
      "roundType": "phone",
      "scheduledAt": "2025-04-28T10:00:00.000Z",
      "status": "completed",
      "interviewer": { "id": 9, "name": "Priya Nair" },
      "hasFeedback": true
    },
    {
      "id": 7,
      "roundType": "technical",
      "scheduledAt": "2025-05-07T14:00:00.000Z",
      "status": "scheduled",
      "interviewer": { "id": 9, "name": "Priya Nair" },
      "hasFeedback": false
    }
  ]
}
```

---

### `GET /interviewer/interviews` — [PROTECTED — interviewer]

List all interviews assigned to the authenticated interviewer.

**Query Params**
| Param | Type | Values |
|---|---|---|
| `status` | string | `scheduled`, `completed`, `cancelled` |

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 7,
      "roundType": "technical",
      "scheduledAt": "2025-05-07T14:00:00.000Z",
      "status": "scheduled",
      "meetingLink": "https://meet.google.com/abc-defg-hij",
      "candidate": {
        "id": 15,
        "name": "Gautham Kumar"
      },
      "job": {
        "id": 21,
        "title": "Senior Backend Engineer"
      }
    }
  ]
}
```

---

### `GET /interviews/:id/candidate` — [PROTECTED — interviewer]

Get candidate profile and resume for a specific interview — used by interviewer before the call.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "candidate": {
      "id": 15,
      "name": "Gautham Kumar",
      "email": "gautham@example.com",
      "phone": "+91 98765 43210",
      "location": "Chennai, India",
      "summary": "Full-stack developer with 4 years of experience...",
      "skills": ["React", "Node.js", "PostgreSQL"],
      "linkedinUrl": "https://linkedin.com/in/gautham",
      "githubUrl": "https://github.com/gautham",
      "resumeUrl": "https://storage.example.com/resumes/gautham_cv_v2.pdf",
      "experience": [
        {
          "company": "StartupXYZ",
          "role": "Backend Developer",
          "from": "2022-01",
          "to": "2024-03"
        }
      ]
    }
  }
}
```

---

### `POST /interviews/:id/feedback` — [PROTECTED — interviewer]

Submit feedback after completing an interview.

**Request**
```json
{
  "rating": 4,
  "strengths": "Strong problem-solving. Clean code. Good communication.",
  "weaknesses": "Needs improvement in system design and scalability thinking.",
  "recommendation": "hire"
}
```

> `rating` accepts: `1` to `5`
> `recommendation` accepts: `"strong_hire"`, `"hire"`, `"no_hire"`, `"strong_no_hire"`

**Response `201`**
```json
{
  "success": true,
  "message": "Feedback submitted.",
  "data": {
    "id": 4,
    "interviewId": 7,
    "rating": 4,
    "recommendation": "hire",
    "submittedAt": "2025-05-07T16:00:00.000Z"
  }
}
```

**Error `422`** — Interview not marked as completed
```json
{
  "success": false,
  "message": "Mark the interview as completed before submitting feedback."
}
```

---

### `GET /interviews/:id/feedback` — [PROTECTED — recruiter/interviewer]

View submitted feedback for an interview.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "id": 4,
    "interviewId": 7,
    "rating": 4,
    "strengths": "Strong problem-solving. Clean code. Good communication.",
    "weaknesses": "Needs improvement in system design and scalability thinking.",
    "recommendation": "hire",
    "submittedBy": {
      "id": 9,
      "name": "Priya Nair"
    },
    "submittedAt": "2025-05-07T16:00:00.000Z"
  }
}
```

**Error `404`** — Feedback not yet submitted
```json
{
  "success": false,
  "message": "Feedback has not been submitted for this interview yet."
}
```

---

---

# MODULE 8 — ANALYTICS

> **Role Required:** `admin` or `recruiter`

---

### `GET /analytics/overview` — [PROTECTED]

Company-level summary metrics for the analytics dashboard.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "totalJobs": 8,
    "activeJobs": 5,
    "totalCandidates": 134,
    "totalApplications": 189,
    "scheduledInterviews": 12,
    "completedInterviews": 47,
    "hiredCount": 6,
    "rejectedCount": 38
  }
}
```

---

### `GET /analytics/pipeline` — [PROTECTED]

Pipeline distribution — candidate count across all stages. Filterable by job.

**Query Params**
| Param | Type | Description |
|---|---|---|
| `jobId` | number | Filter to a specific job |
| `dateFrom` | ISO date | Start of date range |
| `dateTo` | ISO date | End of date range |

**Response `200`**
```json
{
  "success": true,
  "data": {
    "stages": {
      "applied": 42,
      "screening": 28,
      "shortlisted": 19,
      "interview_1": 14,
      "interview_2": 8,
      "offer": 3,
      "hired": 6,
      "rejected": 38
    },
    "conversionRate": "4.5%"
  }
}
```

---

### `GET /analytics/jobs/:jobId` — [PROTECTED]

Per-job analytics breakdown.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "jobId": 21,
    "jobTitle": "Senior Backend Engineer",
    "totalApplicants": 14,
    "stageBreakdown": {
      "applied": 2,
      "screening": 4,
      "shortlisted": 3,
      "interview_1": 2,
      "interview_2": 1,
      "offer": 1,
      "hired": 1,
      "rejected": 3
    },
    "totalInterviews": 6,
    "completedInterviews": 5,
    "averageFeedbackRating": 3.8
  }
}
```

---

---

*HR Recruitment Management System — API Documentation v1.0*
*Total Endpoints: 58*
