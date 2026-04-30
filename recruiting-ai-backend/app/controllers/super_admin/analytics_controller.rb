# frozen_string_literal: true

module SuperAdmin
  class AnalyticsController < BaseController
    def summary
      render json: SuperAdminService.new.analytics_summary
    end
  end
end
