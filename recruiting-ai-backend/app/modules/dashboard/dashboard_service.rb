# frozen_string_literal: true

# DashboardService — aggregate query logic for all dashboard endpoints.
# Extracted from DashboardController so the controller only renders JSON.
class DashboardService
  def summary(company)
    {
      total_jobs:          company.jobs.count,
      active_jobs:         company.jobs.active.count,
      total_candidates:    company.candidates.count,
      total_applications:  Application.joins(:job).where(jobs: { company_id: company.id }).count
    }
  end

  def pipeline(company)
    by_status = Application
      .joins(:job)
      .where(jobs: { company_id: company.id })
      .unscope(:order)
      .group(:status)
      .count

    { pipeline: by_status }
  end

  def reports(company)
    total_interviews     = Interview.joins(application: :job).where(jobs: { company_id: company.id }).count
    completed_interviews = Interview.joins(application: :job).where(jobs: { company_id: company.id }, status: "completed").count
    hired                = Application.joins(:job).where(jobs: { company_id: company.id }, status: "hired").count

    conversion   = total_interviews.positive? ? ((completed_interviews.to_f / total_interviews) * 100).round(2) : 0
    hiring_rate  = company.candidates.count.positive? ? ((hired.to_f / company.candidates.count) * 100).round(2) : 0

    {
      total_interviews:           total_interviews,
      completed_interviews:       completed_interviews,
      interview_conversion_rate:  conversion,
      hired_count:                hired,
      hiring_rate:                hiring_rate
    }
  end
end
