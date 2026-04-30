# frozen_string_literal: true

# CandidateRepository — all Candidate DB queries.
class CandidateRepository
  def find!(id)
    Candidate.find(id)
  end

  def find_by_id(id)
    Candidate.find_by(id: id)
  end

  def list_for_company(company, filters = {})
    # Include external candidates who applied to this company's jobs
    direct_ids  = Candidate.where(company_id: company.id).pluck(:id)
    applied_ids = Candidate.joins(applications: :job)
                           .where(jobs: { company_id: company.id })
                           .pluck(:id)

    scope = Candidate.where(id: (direct_ids | applied_ids))
    scope = scope.where(status: filters[:status]) if filters[:status].present?
    scope
  end

  def build_for_company(company, attrs)
    company.candidates.build(attrs)
  end
end
