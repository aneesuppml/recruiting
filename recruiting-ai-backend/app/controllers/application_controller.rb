# frozen_string_literal: true

class ApplicationController < ActionController::API
  include ResponseHelper

  # ── Global error handling ──────────────────────────────────────────────────
  # All modules raise AppError instead of rendering inline.
  # Catch-all here keeps controllers clean.

  rescue_from AppError do |e|
    render_error(e.message, e.status)
  end

  rescue_from ActiveRecord::RecordNotFound do |_e|
    render_error("Record not found", :not_found)
  end

  rescue_from ActionController::ParameterMissing do |e|
    render_error(e.message, :bad_request)
  end
end
