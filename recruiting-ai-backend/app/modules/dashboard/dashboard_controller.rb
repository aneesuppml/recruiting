# frozen_string_literal: true

class DashboardController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :require_can_view_dashboard!

  def summary
    ensure_company!
    render json: DashboardService.new.summary(current_company)
  end

  def pipeline
    ensure_company!
    render json: DashboardService.new.pipeline(current_company)
  end

  def reports
    ensure_company!
    render json: DashboardService.new.reports(current_company)
  end
end
