# frozen_string_literal: true

class JobsController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_job, only: %i[show update destroy]
  before_action :authorize_job, only: %i[show update destroy]
  before_action :require_can_view_jobs!, only: %i[index show]
  before_action :require_can_manage_jobs!, only: %i[create update destroy]

  def index
    render json: JobService.new.list(current_company, params.permit(:status))
  end

  def show
    render json: @job
  end

  def create
    job = JobService.new.create(current_company, job_params, current_user)
    render json: job, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def update
    JobService.new.update(@job, job_params)
    render json: @job
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def destroy
    @job.destroy
    head :no_content
  end

  private

  def set_job
    @job = Job.find(params[:id])
  end

  def authorize_job
    ensure_company!
    render json: { error: "Forbidden" }, status: :forbidden unless @job.company_id == current_company.id
  end

  def job_params
    params.require(:job).permit(
      :title, :description, :status, :department,
      :location, :experience_level, required_skills: []
    )
  end
end
