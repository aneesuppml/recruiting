# frozen_string_literal: true

class CandidateApplicationsController < ApplicationController
  include CandidateAuthenticatable

  def index
    applications = current_candidate.applications
      .includes(job: :company)
      .unscope(:order)
      .order(applied_at: :desc)
    service = ApplicationService.new
    render json: applications.map { |a| service.candidate_application_json(a) }
  end

  def show
    application = current_candidate.applications.find(params[:id])
    render json: ApplicationService.new.candidate_application_json(application, include_interview: true)
  rescue ActiveRecord::RecordNotFound
    render json: { error: "Not found" }, status: :not_found
  end

  def create
    application = ApplicationService.new.create_candidate(application_params, current_candidate)
    render json: ApplicationService.new.candidate_application_json(application), status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  private

  def application_params
    params.require(:application).permit(:job_id, :resume_url, :cover_note)
  end
end
