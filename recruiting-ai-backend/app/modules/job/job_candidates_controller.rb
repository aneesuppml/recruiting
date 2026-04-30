# frozen_string_literal: true

class JobCandidatesController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_job
  before_action :authorize_job
  before_action :require_can_view_jobs!

  def top_candidates
    candidates = JobService.new.top_candidates(@job)
    render json: { job_id: @job.id, candidates: candidates }
  end

  private

  def set_job
    # Member routes (:on => :member) pass the resource ID as params[:id]
    @job = Job.find(params[:id])
  end

  def authorize_job
    return render json: { error: "Company context required" }, status: :forbidden unless current_company
    render json: { error: "Forbidden" }, status: :forbidden unless @job.company_id == current_company.id
  end
end
