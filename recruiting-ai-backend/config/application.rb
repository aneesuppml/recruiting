require_relative "boot"

require "rails"
# Pick the frameworks you want:
require "active_model/railtie"
require "active_job/railtie"
require "active_record/railtie"
require "active_storage/engine"
require "action_controller/railtie"
require "action_mailer/railtie"
require "action_mailbox/engine"
require "action_text/engine"
require "action_view/railtie"
require "action_cable/engine"
# require "rails/test_unit/railtie"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module RecruitingAi
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 7.2

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

    # ── Custom autoload/eager-load paths ─────────────────────────────────────
    # Each leaf directory is added as a Zeitwerk root so constants defined
    # there resolve at the top level (e.g. ResponseHelper, not Utils::ResponseHelper).
    #
    # NOTE: non-existent directories are silently skipped — safe to add future
    # paths here before their directories are created.
    [
      "app/shared/errors",
      "app/shared/utils",
      "app/shared/validators",
      "app/shared/services",
      "app/shared/concerns/controllers",
      "app/modules"
    ].each do |rel_path|
      abs_path = Rails.root.join(rel_path).to_s
      next unless File.directory?(abs_path)

      config.autoload_paths  << abs_path
      config.eager_load_paths << abs_path
    end
    # ─────────────────────────────────────────────────────────────────────────

    # Configuration for the application, engines, and railties goes here.
    #
    # These settings can be overridden in specific environments using the files
    # in config/environments, which are processed later.
    #
    # config.time_zone = "Central Time (US & Canada)"
    # config.eager_load_paths << Rails.root.join("extras")

    # Only loads a smaller set of middleware suitable for API only apps.
    # Middleware like session, flash, cookies can be added back manually.
    # Skip views, helpers and assets when generating a new resource.
    config.api_only = true
  end
end
