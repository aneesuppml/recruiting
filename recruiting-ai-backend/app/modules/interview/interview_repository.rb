# frozen_string_literal: true

# InterviewRepository — all Interview/Feedback DB queries.
class InterviewRepository
  def list_for_company(company, filters = {}, current_user)
    scope = Interview.joins(application: :job).where(jobs: { company_id: company.id })
    scope = scope.where(application_id: filters[:application_id]) if filters[:application_id].present?

    if current_user.interviewer? && !current_user.admin? && !current_user.recruiter? && !current_user.hiring_manager?
      scope = scope.where(interviewer_id: current_user.id)
    else
      scope = scope.where(interviewer_id: current_user.id) if filters[:mine].present?
    end

    scope
  end

  def find!(id)
    Interview.find(id)
  end

  def feedback_for_interview(interview_id, company)
    Interview.joins(application: :job)
             .find_by!(id: interview_id, jobs: { company_id: company.id })
             .feedbacks
  end

  def find_feedback!(id)
    Feedback.find(id)
  end
end
