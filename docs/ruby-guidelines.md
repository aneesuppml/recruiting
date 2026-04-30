
# 🧱 1. Folder Structure (Best Practice — Feature-Based Rails API)

👉 This is the **current industry-standard approach** for scalable Rails API-only apps.
Mirrors the Node.js feature+layer hybrid — but adapted to Rails conventions.

```bash
app/
  /modules                    # Feature-based (core of your app)

    /auth
      auth_controller.rb      # Handles HTTP: params, status, render JSON
      auth_service.rb         # Business logic: login, signup, token generation
      auth_repository.rb      # DB queries: find_by_email, create_user
      auth_validator.rb       # Params validation (dry-validation or manual)
      auth_routes.rb          # Route definitions (loaded in config/routes.rb)

    /candidate
      candidate_controller.rb
      candidate_auth_controller.rb
      candidate_onboarding_controller.rb
      candidate_profiles_controller.rb
      candidate_jobs_controller.rb
      candidate_applications_controller.rb
      candidate_service.rb
      candidate_repository.rb
      candidate_validator.rb

    /company
      companies_controller.rb
      company_users_controller.rb
      company_service.rb
      company_repository.rb

    /job
      jobs_controller.rb
      job_candidates_controller.rb
      job_service.rb
      job_repository.rb

    /application
      applications_controller.rb
      application_service.rb
      application_repository.rb

    /interview
      interviews_controller.rb
      feedbacks_controller.rb
      interview_service.rb
      interview_repository.rb

    /dashboard
      dashboard_controller.rb
      dashboard_service.rb

    /super_admin                 # Namespaced admin module
      /base_controller.rb
      /companies_controller.rb
      /users_controller.rb
      /analytics_controller.rb

    /public                      # Unauthenticated public endpoints
      /jobs_controller.rb

  /shared                        # Cross-cutting concerns
    /concerns
      /controllers
        authenticatable.rb       # JWT auth: authenticate_user!, current_user
        authorizable.rb          # Role-based access: authorize!, require_role!
        candidate_authenticatable.rb
        company_scope.rb         # Scopes queries to current company

      /models
        # (model-level concerns go here)

    /services
      jwt_service.rb             # Token encode/decode
      resume_parser_service.rb   # AI resume parsing

    /errors
      app_error.rb               # Custom error class: AppError.new(msg, status)

    /utils
      response_helper.rb         # render_success / render_error helpers
      logger.rb                  # Structured logging wrapper

    /validators
      base_validator.rb          # Shared validation helpers

  /models
    application_record.rb        # Base model (all models inherit from this)
    user.rb
    candidate.rb
    company.rb
    job.rb
    application.rb               # (ApplicationRecord conflict → named carefully)
    interview.rb
    feedback.rb
    membership.rb
    role.rb

config/
  routes.rb                      # Centralized routes (loads module routes)
  database.yml
  application.rb
  environments/
    development.rb
    production.rb
    test.rb
  initializers/
    cors.rb
    inflections.rb
    filter_parameter_logging.rb

db/
  schema.rb
  seeds.rb
  migrate/

Gemfile
Rakefile
Dockerfile
docker-compose.yml
.rubocop.yml
.ruby-version
.env
.env.development
.env.production
```

---

# 🧠 Why this structure is the "best"

* ✅ Feature-based (modules = business domains)
* ✅ Layered inside each module (controller / service / repository)
* ✅ Concerns handle cross-cutting auth/role logic (not scattered across files)
* ✅ Scales cleanly to large ATS systems
* ✅ Matches your existing project architecture perfectly

---

# 🔄 2. Request Flow (Clean Architecture)

Every request should follow this flow:

```text
Route → Controller → Service → Repository → DB
```

### Example

```ruby
# routes.rb
resources :jobs, only: %i[index show create update destroy]

# jobs_controller.rb (HTTP layer only)
def index
  jobs = JobService.new(current_user).list_jobs(params)
  render_success(jobs, "Jobs fetched successfully")
end

# job_service.rb (business logic)
def list_jobs(params)
  JobRepository.new.find_by_company(current_user.company_id, params)
end

# job_repository.rb (DB queries only)
def find_by_company(company_id, params)
  Job.where(company_id: company_id).filter_by(params)
end
```

👉 Rule:

* Controller = HTTP layer (params, render, status)
* Service = Business logic
* Repository = DB queries

---

# 🧼 3. Clean Code Principles (NON-NEGOTIABLE)

## 🔹 DRY (Don't Repeat Yourself)

❌ Bad:

```ruby
# in every controller
token = JWT.decode(request.headers["Authorization"]&.split(" ")&.last, ...)
```

✔ Good:

```ruby
# in authenticatable.rb concern
include Authenticatable
before_action :authenticate_user!
```

---

## 🔹 KISS (Keep It Simple, Stupid)

👉 Don't over-engineer

❌ Bad:

* 5 layers of abstraction for a simple CRUD action

✔ Good:

* Simple service + repo

---

## 🔹 YAGNI (You Aren't Gonna Need It)

👉 Don't build features "just in case"

❌ Bad:

* Adding Sidekiq, Redis, event sourcing on day 1

✔ Good:

* Build when the need is clear and present

---

## 🔹 Separation of Concerns

👉 Each layer has ONE job

| Layer      | Responsibility                            |
| ---------- | ----------------------------------------- |
| Controller | Parse params, authenticate, render JSON   |
| Service    | Orchestrate business logic                |
| Repository | Execute DB queries via ActiveRecord       |
| Model      | Validations, associations, data integrity |
| Concern    | Reusable cross-cutting behavior           |

---

## 🔹 Single Responsibility Principle (SRP)

One file = one responsibility. `authenticatable.rb` does auth only. `authorizable.rb` does role-checking only.

---

## 🔹 Skinny Controllers

```ruby
# ❌ Bad — controller doing everything
def create
  user = User.find_by(email: params[:email])
  return render json: { error: "Not found" }, status: 404 unless user
  return render json: { error: "Invalid" }, status: 401 unless user.authenticate(params[:password])
  token = JWT.encode({ user_id: user.id }, ENV["JWT_SECRET"])
  render json: { token: token }
end

# ✔ Good — controller delegates to service
def create
  result = AuthService.new(auth_params).login
  render_success(result, "Login successful")
rescue AppError => e
  render_error(e.message, e.status)
end
```

---

# 🔐 4. Security Best Practices

* Use JWT (access + optional refresh token)
* Hash passwords with `has_secure_password` (bcrypt under the hood)
* Validate all inputs (strong params + validators)
* Use `rack-cors` for secure CORS headers
* Rate limit auth routes (Rack::Attack)
* Never trust raw `params` — whitelist everything
* File upload validation (PDF only, size limits via Active Storage)
* Secrets via `Rails.application.credentials` or `.env` (never hardcoded)

---

# ⚙️ 5. API Design Best Practices

## 🔹 Naming

```http
/api/v1/companies
/api/v1/jobs
/api/v1/applications
/api/v1/interviews
```

✔ plural nouns
✔ consistent casing (kebab-case for URLs)

---

## 🔹 Use `/me` equivalent for current user

```http
GET /profile           → profiles#show (recruiter/user)
GET /candidate/:id     → candidate scoped routes
```

---

## 🔹 Use query params for filtering

```http
GET /api/v1/jobs?location=chennai&skills=react
GET /api/v1/candidates?status=active
```

---

## 🔹 Proper HTTP methods

| Method | Use                      |
| ------ | ------------------------ |
| GET    | fetch / list resources   |
| POST   | create a new resource    |
| PATCH  | partial update           |
| PUT    | full replace (rarely)    |
| DELETE | remove a resource        |

---

## 🔹 Route Namespacing

```ruby
# config/routes.rb
namespace :super_admin, path: "super-admin" do
  resources :companies, only: %i[index create update]
  resources :users,     only: %i[index]
  get "analytics/summary", to: "analytics#summary"
end

scope "/candidate/:candidate_id", as: :candidate do
  get  "onboarding", to: "candidate_onboarding#show"
  patch "onboarding", to: "candidate_onboarding#update"
end
```

---

# 📦 6. Standard API Response Format

👉 Always keep consistent responses via `response_helper.rb`

```ruby
# app/shared/utils/response_helper.rb
module ResponseHelper
  def render_success(data = nil, message = "Success", status = :ok)
    render json: { success: true, data: data, message: message }, status: status
  end

  def render_error(message = "Error", status = :unprocessable_entity)
    render json: { success: false, error: message }, status: status
  end
end
```

Success:

```json
{
  "success": true,
  "data": {},
  "message": "Fetched successfully"
}
```

Error:

```json
{
  "success": false,
  "error": "Unauthorized"
}
```

---

# 🧯 7. Error Handling (VERY IMPORTANT)

Centralize errors with a custom `AppError` class:

```ruby
# app/shared/errors/app_error.rb
class AppError < StandardError
  attr_reader :status

  def initialize(message = "Something went wrong", status = :internal_server_error)
    super(message)
    @status = status
  end
end
```

Rescue globally in `ApplicationController`:

```ruby
class ApplicationController < ActionController::API
  include ResponseHelper

  rescue_from AppError do |e|
    render_error(e.message, e.status)
  end

  rescue_from ActiveRecord::RecordNotFound do |e|
    render_error("Record not found", :not_found)
  end

  rescue_from ActionController::ParameterMissing do |e|
    render_error(e.message, :bad_request)
  end
end
```

---

# 🔐 8. Concerns (CORE ARCHITECTURE PATTERN)

Concerns are the Rails equivalent of middleware / shared utilities. Keep them in `/shared/concerns/`.

## `authenticatable.rb` — JWT Auth

```ruby
# app/controllers/concerns/authenticatable.rb
module Authenticatable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_user!
  end

  private

  def authenticate_user!
    token = request.headers["Authorization"]&.split(" ")&.last
    raise AppError.new("Missing token", :unauthorized) unless token

    payload = JwtService.decode(token)
    @current_user = User.find(payload["user_id"])
  rescue JWT::DecodeError, ActiveRecord::RecordNotFound
    raise AppError.new("Invalid or expired token", :unauthorized)
  end

  def current_user
    @current_user
  end
end
```

## `authorizable.rb` — Role-Based Access

```ruby
# app/controllers/concerns/authorizable.rb
module Authorizable
  extend ActiveSupport::Concern

  private

  def require_role!(*roles)
    unless roles.map(&:to_s).include?(current_user&.role&.name)
      raise AppError.new("Forbidden: insufficient permissions", :forbidden)
    end
  end

  def super_admin?
    current_user&.role&.name == "super_admin"
  end

  def admin?
    current_user&.role&.name.in?(%w[admin super_admin])
  end
end
```

## `company_scope.rb` — Multi-Tenant Scoping

```ruby
# app/controllers/concerns/company_scope.rb
module CompanyScope
  extend ActiveSupport::Concern

  private

  def current_company
    @current_company ||= current_user.company
  end

  def company_scope(model)
    model.where(company_id: current_company.id)
  end
end
```

---

# 📊 9. Logging

Use structured logging (Rails logger + custom wrapper):

```ruby
# app/shared/utils/logger.rb
module AppLogger
  def log_info(message, context = {})
    Rails.logger.info({ message: message, **context }.to_json)
  end

  def log_error(message, error = nil, context = {})
    Rails.logger.error({
      message: message,
      error: error&.message,
      backtrace: error&.backtrace&.first(5),
      **context
    }.to_json)
  end
end
```

Log:

* requests
* errors
* auth events
* background job completions

---

# 🧪 10. Testing Strategy

## 🔹 Unit Tests

* Services (POROs — test in isolation)
* Validators
* Concerns

## 🔹 Integration Tests (Request Specs)

* API endpoints (full stack)
* Auth flow
* Role-based access

Tools:

* RSpec
* FactoryBot
* Shoulda Matchers
* Database Cleaner

```ruby
# spec/requests/jobs_spec.rb
RSpec.describe "Jobs API", type: :request do
  let(:user) { create(:user) }
  let(:headers) { auth_headers(user) }

  describe "GET /jobs" do
    it "returns jobs for current company" do
      get "/jobs", headers: headers
      expect(response).to have_http_status(:ok)
      expect(json_response["success"]).to be true
    end
  end
end
```

---

# ⚡ 11. Performance Practices

* Use pagination everywhere (`kaminari` or `pagy`)
* Avoid large payloads — paginate and filter
* Index DB fields used in WHERE and JOIN
* **Avoid N+1 queries** — use `includes`, `eager_load`, `preload`
* Use `select` to return only needed columns
* Background jobs for heavy tasks (Sidekiq + ActiveJob)

```ruby
# ❌ Bad — N+1
jobs.each { |job| job.company.name }

# ✔ Good
jobs = Job.includes(:company).where(company_id: current_company.id)
```

---

# 🔄 12. Environment Management

```bash
.env                  # Local defaults (gitignored)
.env.development
.env.production
config/credentials.yml.enc   # Rails encrypted secrets
```

Never hardcode:

* `DATABASE_URL`
* `JWT_SECRET`
* `AWS_ACCESS_KEY_ID`
* Any third-party API keys

Access via:

```ruby
ENV.fetch("JWT_SECRET") { raise "JWT_SECRET not set!" }
Rails.application.credentials.aws[:access_key_id]
```

---

# 🧩 13. Validation Layer

Use strong params + dedicated validator objects:

```ruby
# Strong params in controller
def job_params
  params.require(:job).permit(:title, :description, :location, :skills)
end

# Custom validator
class JobValidator
  def initialize(params)
    @params = params
  end

  def valid?
    @params[:title].present? && @params[:description].present?
  end

  def errors
    @errors ||= []
  end
end
```

👉 Never trust request body directly — always validate and whitelist.

---

# 🔐 14. Middleware Usage

Common shared behavior (via Concerns, Rack middleware, or `before_action`):

* `authenticate_user!` — Authenticatable concern
* `require_role!(:admin)` — Authorizable concern
* `company_scope` — CompanyScope concern
* Input validation — strong params
* Error handling — `rescue_from` in ApplicationController
* CORS — `rack-cors` (config/initializers/cors.rb)
* Rate limiting — `rack-attack`

---

# 🚀 15. Versioning (Future-Proof)

```http
/api/v1/jobs
/api/v1/candidates
```

In routes:

```ruby
namespace :api do
  namespace :v1 do
    resources :jobs
    resources :candidates
  end
end
```

---

# 🧠 16. Development Strategy (IMPORTANT FOR THIS PROJECT)

Based on the ATS architecture:

### Build order:

1. Auth (User + Candidate JWT auth)
2. Company (Multi-tenant scoping)
3. Job (Core domain entity)
4. Candidate (Profile + Resume parsing)
5. Application (Candidate → Job mapping)
6. Interview (Scheduling + Feedback)
7. Dashboard + Analytics
8. Super Admin

👉 Each module = its own controller + service + repository grouping.

---

# 🎯 Final Golden Rules

If you remember only this, you'll build a solid Rails API backend:

1. **Structure by feature (modules)**
2. **Separate controller / service / repository**
3. **Put cross-cutting logic in concerns** (`authenticatable.rb`, `authorizable.rb`)
4. **Keep controllers thin** — delegate everything to services
5. **Don't over-engineer early (YAGNI)**
6. **Avoid duplicate logic (DRY) — use shared concerns and base classes**
7. **Validate everything — use strong params + validators**
8. **Centralize error handling** — `rescue_from` + `AppError`
9. **Write clean, readable Ruby** — expressive method names, short methods
10. **Build module by module** — auth → company → job → candidate → interview
