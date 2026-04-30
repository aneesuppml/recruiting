# frozen_string_literal: true

# JobRepository — all Job DB queries.
class JobRepository
  def find_by_company(company, filters = {})
    scope = company.jobs
    scope = scope.where(status: filters[:status]) if filters[:status].present?
    scope
  end

  def find!(id)
    Job.find(id)
  end

  def build_for_company(company, attrs, user)
    job = company.jobs.build(attrs)
    job.created_by_id = user.id
    job
  end
end
