# frozen_string_literal: true

# InterviewService — business logic for scheduling interviews and managing feedback.
class InterviewService
  def create(params)
    interview = Interview.new(params.to_h)
    raise AppError.new(interview.errors.full_messages.join(", "), :unprocessable_entity) unless interview.save

    interview
  end

  def update(interview, params)
    raise AppError.new(interview.errors.full_messages.join(", "), :unprocessable_entity) unless interview.update(params.to_h)

    interview
  end

  def create_feedback(params)
    feedback = Feedback.new(params.to_h)
    raise AppError.new(feedback.errors.full_messages.join(", "), :unprocessable_entity) unless feedback.save

    feedback
  end

  def update_feedback(feedback, params)
    raise AppError.new(feedback.errors.full_messages.join(", "), :unprocessable_entity) unless feedback.update(params.to_h)

    feedback
  end
end
