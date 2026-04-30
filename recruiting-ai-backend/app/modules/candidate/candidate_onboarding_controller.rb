# frozen_string_literal: true

# CandidateOnboardingController handles the multi-step onboarding wizard for external candidates.
# All endpoints require candidate JWT (CandidateAuthenticatable).
#
# Steps:
#   1 – Basic Info (name, phone, location)
#   2 – Resume Upload + AI Parsing  (resume_url, resume_text, skills, summary)
#   3 – Professional Links (linkedin_url, github_url, portfolio_url)
#   4 – Preferences (preferred_role, preferred_location, salary_min, salary_max, preferred_skills)

class CandidateOnboardingController < ApplicationController
  include CandidateAuthenticatable

  def show
    render json: CandidateService.new.onboarding_json(current_candidate)
  end

  def update
    candidate = CandidateService.new.update_onboarding(current_candidate, onboarding_update_params)
    render json: CandidateService.new.onboarding_json(candidate)
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def save_step
    step = params[:step].to_i
    unless (1..Candidate::ONBOARDING_STEPS).cover?(step)
      return render json: { error: "Invalid step. Must be 1–#{Candidate::ONBOARDING_STEPS}." }, status: :unprocessable_entity
    end

    candidate = CandidateService.new.save_onboarding_step(
      current_candidate, step, step_params_for(step)
    )
    render json: CandidateService.new.onboarding_json(candidate), status: :ok
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def skip
    candidate = CandidateService.new.skip_onboarding(current_candidate)
    render json: { message: "Onboarding skipped.", candidate: CandidateService.new.onboarding_json(candidate) }
  end

  private

  def step_params_for(step)
    case step
    when 1
      params.require(:candidate).permit(:name, :phone, :location).to_h.symbolize_keys
    when 2
      p = params.require(:candidate).permit(:resume_url, :resume_text, :summary, skills: []).to_h.symbolize_keys
      if p[:skills].is_a?(String)
        p[:skills] = p[:skills].split(",").map(&:strip).reject(&:blank?)
      end
      p
    when 3
      params.require(:candidate).permit(:linkedin_url, :github_url, :portfolio_url).to_h.symbolize_keys
    when 4
      raw = params.require(:candidate).permit(
        preferences: %i[preferred_role preferred_location salary_min salary_max],
        preferred_skills: []
      ).to_h.symbolize_keys
      prefs = raw[:preferences]&.to_h&.symbolize_keys || {}
      prefs[:preferred_skills] = raw[:preferred_skills] if raw[:preferred_skills].present?
      { preferences: prefs }
    else
      {}
    end
  end

  def onboarding_update_params
    params.require(:candidate).permit(
      :name, :phone, :location,
      :resume_url, :resume_text, :summary,
      :linkedin_url, :github_url, :portfolio_url,
      :current_step, :onboarding_completed,
      skills: [], experience: [],
      preferences: %i[preferred_role preferred_location salary_min salary_max],
      preferred_skills: []
    )
  end
end