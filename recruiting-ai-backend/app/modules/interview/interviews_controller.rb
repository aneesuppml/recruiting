# frozen_string_literal: true

class InterviewsController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_interview, only: %i[show update destroy]
  before_action :authorize_interview, only: %i[show update destroy]
  before_action :require_can_view_interviews!, only: %i[index show]
  before_action :require_can_manage_interviews!, only: %i[create update destroy]
  before_action :require_interviewer_assigned_for_show!, only: %i[show]

  def index
    render json: InterviewRepository.new.list_for_company(current_company, params.permit(:application_id, :mine), current_user)
  end

  def show
    render json: @interview
  end

  def create
    interview = InterviewService.new.create(interview_params)
    render json: interview, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def update
    InterviewService.new.update(@interview, interview_params)
    render json: @interview
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def destroy
    @interview.destroy
    head :no_content
  end

  private

  def set_interview
    @interview = Interview.find(params[:id])
  end

  def require_interviewer_assigned_for_show!
    require_interviewer_assigned_to!(@interview)
  end

  def authorize_interview
    ensure_company!
    render json: { error: "Forbidden" }, status: :forbidden unless @interview.application.job.company_id == current_company.id
  end

  def interview_params
    params.require(:interview).permit(:application_id, :round_type, :interviewer_id, :scheduled_at, :status)
  end
end
