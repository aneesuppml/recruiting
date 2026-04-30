# frozen_string_literal: true

Rails.application.routes.draw do
  # ── Health check ────────────────────────────────────────────────────────────
  get "up" => "rails/health#show", as: :rails_health_check

  # ── API Documentation ────────────────────────────────────────────────────────
  get "api-docs",            to: "api_docs#ui"
  get "api-docs/openapi.yaml", to: "api_docs#openapi"

  # ── Public (no auth required) ────────────────────────────────────────────────
  get "public/jobs",     to: "public/jobs#index"
  get "public/jobs/:id", to: "public/jobs#show", as: :public_job

  # ── Auth (recruiter / company signup + login) ────────────────────────────────
  post "signup", to: "auth#signup"
  post "login",  to: "auth#login"

  # ── Recruiter profile ────────────────────────────────────────────────────────
  get   "profile", to: "user_profiles#show"
  patch "profile", to: "user_profiles#update"

  # ── Company ──────────────────────────────────────────────────────────────────
  get "company/status", to: "companies#status"

  resources :companies, only: %i[index show create update] do
    resources :users, only: %i[index create], controller: "company_users"
  end

  # ── Jobs ─────────────────────────────────────────────────────────────────────
  resources :jobs, only: %i[index show create update destroy] do
    get "top_candidates", on: :member, to: "job_candidates#top_candidates"
  end

  # ── Candidates (recruiter-side) ──────────────────────────────────────────────
  resources :candidates, only: %i[index show create update destroy] do
    post "parse_resume", on: :member, to: "candidate_profiles#parse_resume"
  end

  # ── Applications (recruiter-side) ────────────────────────────────────────────
  resources :applications, only: %i[index show create update destroy]

  # ── Interviews ───────────────────────────────────────────────────────────────
  resources :interviews, only: %i[index show create update destroy]

  # ── Feedback ─────────────────────────────────────────────────────────────────
  get        "feedback/:interview_id", to: "feedbacks#index", as: :interview_feedback
  resources  :feedbacks, only: %i[show create update destroy]

  # ── Dashboard ────────────────────────────────────────────────────────────────
  get "dashboard/summary",  to: "dashboard#summary"
  get "dashboard/pipeline", to: "dashboard#pipeline"
  get "dashboard/reports",  to: "dashboard#reports"

  # ── Candidate (external / candidate JWT) ─────────────────────────────────────
  post "candidate/signup", to: "candidate_auth#signup"
  post "candidate/login",  to: "candidate_auth#login"

  scope "/candidate/:candidate_id", as: :candidate do
    # Onboarding wizard
    get   "onboarding",      to: "candidate_onboarding#show"
    patch "onboarding",      to: "candidate_onboarding#update"
    post  "onboarding/step", to: "candidate_onboarding#save_step"
    post  "onboarding/skip", to: "candidate_onboarding#skip"

    # Profile & file uploads
    get  "profile",                 to: "candidate_profiles#show"
    patch "profile",                to: "candidate_profiles#update"
    post "upload_resume",           to: "candidate_profiles#upload_resume"
    post "upload_profile_picture",  to: "candidate_profiles#upload_profile_picture"

    # Job browsing
    get "jobs",      to: "candidate_jobs#index"
    get "jobs/:id",  to: "candidate_jobs#show"

    # Applications
    get  "dashboard",          to: "candidate_applications#index"
    get  "applications/:id",   to: "candidate_applications#show"
    post "applications",       to: "candidate_applications#create"
  end

  # ── Super Admin ──────────────────────────────────────────────────────────────
  namespace :super_admin, path: "super-admin" do
    resources :companies, only: %i[index create update]
    resources :users,     only: %i[index]
    get "analytics/summary", to: "analytics#summary"
  end
end
