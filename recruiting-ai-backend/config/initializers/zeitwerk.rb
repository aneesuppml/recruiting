# frozen_string_literal: true

# ── Zeitwerk configuration ────────────────────────────────────────────────────
#
# Directory layout after full refactor:
#
#   app/modules/<domain>/          Non-namespaced feature modules
#     Collapsed → constants at top level:
#       app/modules/auth/auth_controller.rb   → AuthController
#       app/modules/auth/auth_service.rb      → AuthService
#       app/modules/job/job_service.rb        → JobService
#       etc.
#
#   app/controllers/super_admin/   SuperAdmin-namespaced controllers
#     Standard Rails path, NOT collapsed.
#     Zeitwerk maps naturally:
#       super_admin/companies_controller.rb → SuperAdmin::CompaniesController ✓
#
#   app/shared/<layer>/            Top-level shared infrastructure (leaf roots)
#     Registered as autoload roots in config/application.rb.
#     SuperAdminService lives here as a top-level constant.
#
# Collapse all non-namespaced domain module dirs:

%w[
  app/modules/auth
  app/modules/company
  app/modules/job
  app/modules/candidate
  app/modules/application
  app/modules/interview
  app/modules/dashboard
].each do |path|
  full_path = Rails.root.join(path)
  Rails.autoloaders.main.collapse(full_path) if full_path.exist?
end

# NOTE: app/modules/super_admin/ is intentionally empty.
# Super admin controllers live in app/controllers/super_admin/ (standard namespace).
# SuperAdminService lives in app/shared/services/ (top-level).
