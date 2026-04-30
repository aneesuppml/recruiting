# frozen_string_literal: true

class FeedbacksController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_feedback, only: %i[show update destroy]
  before_action :authorize_feedback, only: %i[show update destroy]
  before_action :require_can_manage_feedback!, only: %i[index show create update destroy]
  before_action :authorize_feedback_create, only: %i[create]

  def index
    feedbacks = InterviewRepository.new.feedback_for_interview(params[:interview_id], current_company)
    interview = Interview.joins(application: :job).find_by!(id: params[:interview_id], jobs: { company_id: current_company.id })
    if current_user.interviewer? && !current_user.admin? && !current_user.recruiter? && !current_user.hiring_manager?
      return render json: { error: "Forbidden" }, status: :forbidden unless interview.interviewer_id == current_user.id
    end
    render json: feedbacks
  end

  def show
    render json: @feedback
  end

  def create
    feedback = InterviewService.new.create_feedback(feedback_params)
    render json: feedback, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def update
    InterviewService.new.update_feedback(@feedback, feedback_params)
    render json: @feedback
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def destroy
    @feedback.destroy
    head :no_content
  end

  private

  def set_feedback
    @feedback = Feedback.find(params[:id])
  end

  def authorize_feedback_create
    ensure_company!
    interview = Interview.joins(application: :job).find_by(id: params[:feedback][:interview_id], jobs: { company_id: current_company.id })
    return render json: { error: "Forbidden" }, status: :forbidden unless interview
    if current_user.interviewer? && !current_user.admin? && !current_user.recruiter? && !current_user.hiring_manager?
      return render json: { error: "Forbidden" }, status: :forbidden unless interview.interviewer_id == current_user.id
    end
  end

  def authorize_feedback
    ensure_company!
    job = @feedback.interview.application.job
    return render json: { error: "Forbidden" }, status: :forbidden unless job.company_id == current_company.id
    if current_user.interviewer? && !current_user.admin? && !current_user.recruiter? && !current_user.hiring_manager?
      render json: { error: "Forbidden" }, status: :forbidden unless @feedback.interview.interviewer_id == current_user.id
    end
  end

  def feedback_params
    params.require(:feedback).permit(:interview_id, :rating, :strengths, :weaknesses, :recommendation)
  end
end
