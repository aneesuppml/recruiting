# frozen_string_literal: true

# ApplicationRepository — all Application DB queries.
class ApplicationRepository
  def list_for_company(company, filters = {})
    scope = Application.joins(:job).where(jobs: { company_id: company.id })
    scope = scope.where(job_id:       filters[:job_id])       if filters[:job_id].present?
    scope = scope.where(candidate_id: filters[:candidate_id]) if filters[:candidate_id].present?
    scope = scope.where(status:       filters[:status])       if filters[:status].present?
    scope
  end

  def find!(id)
    Application.find(id)
  end
end
