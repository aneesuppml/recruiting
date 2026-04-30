# frozen_string_literal: true

# ApplicationService — business logic for recruiter-side and candidate-side application flows.
class ApplicationService
  # Creates a recruiter-initiated application.
  def create_recruiter(params, user)
    application          = Application.new(params.to_h)
    application.user_id  = user.id
    application.applied_at ||= Time.current

    raise AppError.new(application.errors.full_messages.join(", "), :unprocessable_entity) unless application.save

    application
  end

  # Creates a candidate self-application and enqueues AI processing.
  def create_candidate(params, candidate)
    application              = Application.new(params.to_h.slice(:job_id, :resume_url, :cover_note))
    application.candidate_id = candidate.id
    application.user_id      = nil
    application.applied_at   = Time.current
    application.status       = "applied"

    raise AppError.new(application.errors.full_messages.join(", "), :unprocessable_entity) unless application.save

    ApplicationProcessingJob.perform_later(application.id)
    application
  end

  def update(application, params)
    raise AppError.new(application.errors.full_messages.join(", "), :unprocessable_entity) unless application.update(params.to_h)

    application
  end

  # Serialises a candidate-facing application with optional interview detail.
  def candidate_application_json(application, include_interview: false)
    j = application.job
    c = j.company
    h = {
      id:           application.id,
      job_id:       application.job_id,
      job_title:    j.title,
      company_name: c&.name,
      company_id:   c&.id,
      applied_at:   application.applied_at,
      status:       application.status,
      resume_url:   application.resume_url,
      cover_note:   application.cover_note,
      ai_score:     application.ai_score
    }

    if include_interview
      interview = application.interviews.where(status: "scheduled").order(scheduled_at: :desc).first
      h[:interview] = interview ? {
        id:            interview.id,
        round_type:    interview.round_type,
        scheduled_at:  interview.scheduled_at,
        meeting_link:  interview.meeting_link,
        interviewer:   interview.interviewer ? {
          id:    interview.interviewer.id,
          name:  interview.interviewer.name,
          email: interview.interviewer.email
        } : nil
      } : nil
    end

    h
  end
end
