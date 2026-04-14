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

  # GET /candidate/onboarding
  # Returns the current onboarding state for the authenticated candidate.
  def show
    render json: onboarding_json(current_candidate)
  end

  # PATCH /candidate/onboarding
  # Generic partial-update — saves any subset of onboarding fields and recomputes scores.
  def update
    if current_candidate.update(onboarding_update_params)
      current_candidate.compute_profile_completion!
      render json: onboarding_json(current_candidate)
    else
      render json: { errors: current_candidate.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # POST /candidate/onboarding/step
  # Saves a specific step's data, advances current_step, and optionally marks onboarding complete.
  def save_step
    step = params[:step].to_i
    unless (1..Candidate::ONBOARDING_STEPS).cover?(step)
      return render json: { error: "Invalid step. Must be 1–#{Candidate::ONBOARDING_STEPS}." }, status: :unprocessable_entity
    end

    attrs = step_params_for(step)

    # For Step 2: run AI resume parsing if resume_url or resume_text is provided.
    if step == 2
      resume_input = attrs[:resume_url].presence ||
                     attrs[:resume_text].presence ||
                     current_candidate.resume_url.presence ||
                     current_candidate.resume_text.presence

      if resume_input.present?
        extracted_text  = ResumeParserService.extract_text(resume_input)
        extracted_skills = ResumeParserService.extract_skills(extracted_text)

        # Merge parsed skills with any manually provided skills.
        manual_skills = attrs[:skills] || current_candidate.skills || []
        merged_skills  = (manual_skills + extracted_skills).uniq.first(40)

        attrs = attrs.merge(
          resume_text:  extracted_text,
          skills:       merged_skills,
          resume_data:  build_resume_data(extracted_text, merged_skills, attrs)
        )
      end
    end

    # Advance step only forward; never regress automatically.
    next_step = [step + 1, Candidate::ONBOARDING_STEPS].min
    completed = step == Candidate::ONBOARDING_STEPS

    attrs = attrs.merge(
      current_step:          [next_step, (current_candidate.current_step || 1)].max,
      onboarding_completed:  completed || current_candidate.onboarding_completed
    )

    if current_candidate.update(attrs)
      current_candidate.compute_profile_completion!
      render json: onboarding_json(current_candidate), status: :ok
    else
      render json: { errors: current_candidate.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # POST /candidate/onboarding/skip
  # Allows candidate to skip onboarding (marks completed so the gate doesn't redirect again).
  def skip
    current_candidate.update_columns(
      onboarding_completed: true,
      current_step:         Candidate::ONBOARDING_STEPS
    )
    current_candidate.compute_profile_completion!
    render json: { message: "Onboarding skipped.", candidate: onboarding_json(current_candidate) }
  end

  private

  # -----------------------------------------------------------------
  # Strong params per step
  # -----------------------------------------------------------------

  def step_params_for(step)
    case step
    when 1
      params.require(:candidate).permit(:name, :phone, :location).to_h.symbolize_keys
    when 2
      p = params.require(:candidate).permit(:resume_url, :resume_text, :summary, skills: []).to_h.symbolize_keys
      # skills may arrive as a comma-string from multipart forms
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
      if raw[:preferred_skills].present?
        prefs[:preferred_skills] = raw[:preferred_skills]
      end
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
      skills: [],
      experience: [],
      preferences: %i[preferred_role preferred_location salary_min salary_max],
      preferred_skills: []
    )
  end

  # -----------------------------------------------------------------
  # Helpers
  # -----------------------------------------------------------------

  def build_resume_data(text, skills, attrs)
    {
      raw_text:        text.to_s.truncate(5000),
      extracted_skills: skills,
      summary:          attrs[:summary].presence || current_candidate.summary,
      parsed_at:        Time.current.iso8601
    }
  end

  def onboarding_json(candidate)
    {
      id:                    candidate.id,
      name:                  candidate.name,
      email:                 candidate.email,
      phone:                 candidate.phone,
      location:              candidate.location,
      resume_url:            candidate.resume_url,
      resume_text:           candidate.resume_text,
      summary:               candidate.summary,
      skills:                candidate.skills || [],
      linkedin_url:          candidate.linkedin_url,
      github_url:            candidate.github_url,
      portfolio_url:         candidate.portfolio_url,
      experience:            candidate.experience || [],
      preferences:           candidate.preferences || {},
      resume_data:           candidate.resume_data || {},
      current_step:          candidate.current_step || 1,
      onboarding_completed:  candidate.onboarding_completed,
      profile_completion:    candidate.profile_completion || 0,
      profile_strength_score: candidate.profile_strength_score&.to_f || 0.0,
      total_steps:           Candidate::ONBOARDING_STEPS
    }
  end
end