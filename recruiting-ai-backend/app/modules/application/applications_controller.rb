# frozen_string_literal: true

class ApplicationsController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_application, only: %i[show update destroy]
  before_action :authorize_application, only: %i[show update destroy]
  before_action :require_can_view_applications!, only: %i[index show]
  before_action :require_can_manage_applications!, only: %i[create destroy]
  before_action :require_can_update_application!, only: %i[update]

  def index
    render json: ApplicationRepository.new.list_for_company(current_company, params.permit(:job_id, :candidate_id, :status))
  end

  def show
    render json: @application
  end

  def create
    application = ApplicationService.new.create_recruiter(application_params, current_user)
    render json: application, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def update
    ApplicationService.new.update(@application, application_params)
    render json: @application
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def destroy
    @application.destroy
    head :no_content
  end

  private

  def set_application
    @application = Application.find(params[:id])
  end

  def authorize_application
    ensure_company!
    render json: { error: "Forbidden" }, status: :forbidden unless @application.job.company_id == current_company.id
  end

  def application_params
    params.require(:application).permit(
      :job_id, :candidate_id, :status, :applied_at,
      :resume_url, :cover_note, :ai_score, parsed_skills: []
    )
  end
end
