Perfect — now we’re moving into **execution-level clarity**, not just ideas.

I’ll convert your onboarding idea into a **clean STAR-format Action Item**, but engineered like a **real system task** that your codebase AI can execute.

---

# 🔴 ACTION ITEM — Multi-Step AI-Assisted Onboarding System (STAR)

## ⭐ **S — Situation**

The current candidate system lacks a structured onboarding flow.
Candidates can sign up and directly access job listings and applications, but:

* There is **no structured profile creation process**
* No centralized candidate data (skills, experience, resume insights)
* Resume parsing exists only at application level (not profile level) 
* No profile completion tracking or scoring
* No “save & resume later” capability

Additionally, the system analysis highlights:

* Missing candidate identity layer (no profile page) 
* Weak engagement after signup
* Poor data availability for AI matching

---

## 🎯 **T — Task**

Design and implement a **Multi-Step AI-Assisted Candidate Onboarding System** that:

* Structures candidate registration into **4 guided steps**
* Builds a **complete candidate profile**
* Integrates **AI resume parsing & scoring**
* Supports **partial save & resume**
* Provides **profile completeness tracking**

This onboarding should trigger:
👉 **Immediately after candidate signup/login (first-time users only)**

---

## ⚙️ **A — Action**

### 🔹 **1. Frontend — Wizard-Based Onboarding Flow**

#### Steps:

1. **Basic Info**

   * Name, phone, location
2. **Resume Upload + AI Parsing**

   * Upload file / URL
   * Auto-extract:

     * Skills
     * Experience
     * Summary
3. **Professional Links**

   * LinkedIn, GitHub, Portfolio
4. **Preferences**

   * Job role, location, salary, skills

---

#### Components:

* `OnboardingLayout.jsx`
* `Step1BasicInfo.jsx`
* `Step2ResumeUpload.jsx`
* `Step3Links.jsx`
* `Step4Preferences.jsx`
* `ProgressStepper.jsx`

---

#### State Management:

* Use **Context / Redux**

```js
onboardingState = {
  currentStep: 2,
  data: { basicInfo, resumeData, links, preferences },
  completionPercentage: 50
}
```

---

#### UX Enhancements:

* Stepper (progress bar)
* Validation before next step
* Optional fields (reduce drop-offs)
* “Save & Exit” button
* Smart suggestions:

  * “Add GitHub to improve profile strength”

---

---

### 🔹 **2. Backend — Onboarding API System**

#### Endpoint Design:

```
GET    /candidate/{id}/onboarding
POST   /candidate/{id}/onboarding/step
PATCH  /candidate/{id}/onboarding
```

---

#### Behavior:

* Save data **step-by-step**
* Track:

  * `current_step`
  * `completion_percentage`
* Allow:

  * Resume later
  * Partial completion

---

#### Controller:

```
CandidateOnboardingController
```

---

---

### 🔹 **3. Candidate Schema Extension**

Extend Candidate model:

```ruby
current_step: integer
profile_completion: integer
profile_strength_score: float

resume_data: jsonb
skills: string[]
experience: jsonb
links: jsonb
preferences: jsonb
```

---

#### Why:

* Needed for:

  * Dashboard insights
  * AI matching
  * Recruiter filtering

---

---

### 🔹 **4. Resume Parsing Pipeline (AI Integration)**

#### Flow:

1. Upload resume
2. Extract text
3. Parse:

   * Skills
   * Experience
   * Summary
4. Store in `resume_data`

---

#### Integration:

* Extend existing AI service used in:

  * `/candidates/:id/parse_resume` 

---

#### Important Fix:

👉 Current system parses resume **after application only**
👉 Move parsing to **onboarding stage**

---

---

### 🔹 **5. Profile Scoring System**

Generate:

```js
profile_strength = f(
  skills_count,
  resume_uploaded,
  links_present,
  experience_depth
)
```

---

#### Output:

* Show:

  * “Profile Strength: 75%”
* Used for:

  * Candidate motivation
  * Recruiter ranking

---

---

### 🔹 **6. Navigation & Flow Integration**

#### After Signup:

```
/candidate/signup → onboarding
```

#### Route Protection:

* If onboarding incomplete:

```
redirect → /candidate/onboarding
```

---

#### Resume Later:

* Resume from `current_step`

---

---

### 🔹 **7. Security & File Handling**

* Use:

  * Cloud storage / local storage
* Validate:

  * File type (PDF/DOCX)
  * Size limits
* Sanitize inputs

---

---

### 🔹 **8. Future Extensibility Hooks**

Design system to support:

* GitHub auto-fetch
* LinkedIn parsing
* Recruiter auto-matching
* AI recommendations

---

---

## 📈 **R — Result**

After implementation, the system will:

### ✅ Functional Outcomes

* Structured candidate onboarding
* Persistent, complete candidate profiles
* Resume parsing before job application
* Save & resume onboarding flow

---

### 🚀 Product Outcomes

* Improved candidate engagement
* Better AI matching accuracy
* Reduced drop-offs
* Strong foundation for:

  * Profile page
  * Recommendations
  * Recruiter insights

---

### 📊 System Outcomes

* Clean candidate data model
* Scalable onboarding architecture
* Extensible AI pipeline

---

# 🧠 FINAL INSIGHT (VERY IMPORTANT)

This action is not just a “feature” — it becomes:

👉 **The foundation of your entire candidate system**

Everything depends on it:

* Profile Page
* Job Matching
* AI Shortlisting
* Dashboard

