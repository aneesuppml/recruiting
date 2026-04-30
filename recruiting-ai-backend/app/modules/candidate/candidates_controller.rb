# frozen_string_literal: true

class CandidatesController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_candidate, only: %i[show update destroy]
  before_action :authorize_candidate, only: %i[show update destroy]
  before_action :require_can_view_candidates!, only: %i[index show]
  before_action :require_can_manage_candidates!, only: %i[create update destroy]

  def index
    render json: CandidateRepository.new.list_for_company(current_company, params.permit(:status))
  end

  def show
    render json: @candidate
  end

  def create
    candidate = CandidateRepository.new.build_for_company(current_company, candidate_params)
    if candidate.save
      render json: candidate, status: :created
    else
      render json: { errors: candidate.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @candidate.update(candidate_params)
      render json: @candidate
    else
      render json: { errors: @candidate.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @candidate.destroy
    head :no_content
  end

  private

  def set_candidate
    @candidate = Candidate.find(params[:id])
  end

  def authorize_candidate
    ensure_company!
    allowed_direct = @candidate.company_id == current_company.id
    allowed_via_application =
      @candidate
        .applications
        .joins(:job)
        .where(jobs: { company_id: current_company.id })
        .exists?

    render json: { error: "Forbidden" }, status: :forbidden unless allowed_direct || allowed_via_application
  end

  def candidate_params
    params.require(:candidate).permit(:name, :email, :phone, :resume_url, :linkedin_url, :status)
  end
end
