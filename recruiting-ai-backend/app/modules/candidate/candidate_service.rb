# frozen_string_literal: true

# CandidateService — business logic for candidate auth, onboarding, profile, and resume parsing.
# Extracted from: CandidateAuthController, CandidateOnboardingController, CandidateProfilesController,
#                 CandidateResumeController, CandidatesController.
class CandidateService
  # ── Auth ──────────────────────────────────────────────────────────────────

  def register(params)
    candidate             = Candidate.new(params.to_h)
    candidate.company_id  = nil
    candidate.status      = "new"
    candidate.current_step           = 1
    candidate.onboarding_completed   = false

    raise AppError.new(candidate.errors.full_messages.join(", "), :unprocessable_entity) unless candidate.save

    token = JwtService.encode({ candidate_id: candidate.id })
    { candidate: candidate_auth_json(candidate), token: token }
  end

  def login(email:, password:)
    candidate = Candidate.find_by(email: email, company_id: nil)
    raise AppError.new("Invalid email or password", :unauthorized) unless candidate&.authenticate(password)

    token = JwtService.encode({ candidate_id: candidate.id })
    { candidate: candidate_auth_json(candidate), token: token }
  end

  # ── Onboarding ────────────────────────────────────────────────────────────

  # Saves a specific step, advances current_step, runs AI parsing on step 2.
  def save_onboarding_step(candidate, step, raw_attrs)
    attrs = raw_attrs.to_h.symbolize_keys

    if step == 2
      resume_input = attrs[:resume_url].presence ||
                     attrs[:resume_text].presence ||
                     candidate.resume_url.presence ||
                     candidate.resume_text.presence

      if resume_input.present?
        extracted_text   = ResumeParserService.extract_text(resume_input)
        extracted_skills = ResumeParserService.extract_skills(extracted_text)
        manual_skills    = attrs[:skills] || candidate.skills || []
        merged_skills    = (manual_skills + extracted_skills).uniq.first(40)

        attrs = attrs.merge(
          resume_text: extracted_text,
          skills:      merged_skills,
          resume_data: build_resume_data(extracted_text, merged_skills, attrs, candidate)
        )
      end
    end

    next_step = [step + 1, Candidate::ONBOARDING_STEPS].min
    completed = step == Candidate::ONBOARDING_STEPS

    attrs = attrs.merge(
      current_step:         [next_step, (candidate.current_step || 1)].max,
      onboarding_completed: completed || candidate.onboarding_completed
    )

    raise AppError.new(candidate.errors.full_messages.join(", "), :unprocessable_entity) unless candidate.update(attrs)

    candidate.compute_profile_completion!
    candidate
  end

  # Marks onboarding as skipped/complete without requiring step data.
  def skip_onboarding(candidate)
    candidate.update_columns(
      onboarding_completed: true,
      current_step:         Candidate::ONBOARDING_STEPS
    )
    candidate.compute_profile_completion!
    candidate
  end

  # Updates arbitrary onboarding fields (generic PATCH).
  def update_onboarding(candidate, attrs)
    raise AppError.new(candidate.errors.full_messages.join(", "), :unprocessable_entity) unless candidate.update(attrs.to_h)

    candidate.compute_profile_completion!
    candidate
  end

  # ── Profile ───────────────────────────────────────────────────────────────

  def update_profile(candidate, attrs)
    raise AppError.new(candidate.errors.full_messages.join(", "), :unprocessable_entity) unless candidate.update(attrs.to_h)

    candidate.compute_profile_completion!
    candidate
  end

  # Attaches a resume file, parses text + skills, persists.
  def upload_resume(candidate, file)
    candidate.resume_file.attach(file)

    begin
      text   = file.tempfile.read.to_s
      skills = ResumeParserService.extract_skills(text)
      candidate.update!(resume_text: text, skills: skills) if text.present?
    rescue StandardError
      # Ignore parse errors — file is still attached
    end

    candidate.compute_profile_completion!
    candidate
  end

  def upload_profile_picture(candidate, file)
    candidate.profile_picture.attach(file)
    candidate
  end

  # ── Resume Parsing (recruiter-side) ──────────────────────────────────────

  def parse_resume(candidate, input)
    text   = ResumeParserService.extract_text(input)
    skills = ResumeParserService.extract_skills(text)
    candidate.update!(resume_text: text, skills: skills)
    { candidate: candidate, skills: skills }
  end

  # ── JSON helpers ─────────────────────────────────────────────────────────

  def candidate_auth_json(candidate)
    {
      id:                   candidate.id,
      name:                 candidate.name,
      email:                candidate.email,
      phone:                candidate.phone,
      location:             candidate.location,
      skills:               candidate.skills || [],
      onboarding_completed: candidate.onboarding_completed,
      current_step:         candidate.current_step || 1,
      profile_completion:   candidate.profile_completion || 0
    }
  end

  def onboarding_json(candidate)
    {
      id:                      candidate.id,
      name:                    candidate.name,
      email:                   candidate.email,
      phone:                   candidate.phone,
      location:                candidate.location,
      resume_url:              candidate.resume_url,
      resume_text:             candidate.resume_text,
      summary:                 candidate.summary,
      skills:                  candidate.skills || [],
      linkedin_url:            candidate.linkedin_url,
      github_url:              candidate.github_url,
      portfolio_url:           candidate.portfolio_url,
      experience:              candidate.experience || [],
      preferences:             candidate.preferences || {},
      resume_data:             candidate.resume_data || {},
      current_step:            candidate.current_step || 1,
      onboarding_completed:    candidate.onboarding_completed,
      profile_completion:      candidate.profile_completion || 0,
      profile_strength_score:  candidate.profile_strength_score&.to_f || 0.0,
      total_steps:             Candidate::ONBOARDING_STEPS
    }
  end

  private

  def build_resume_data(text, skills, attrs, candidate)
    {
      raw_text:         text.to_s.truncate(5000),
      extracted_skills: skills,
      summary:          attrs[:summary].presence || candidate.summary,
      parsed_at:        Time.current.iso8601
    }
  end
end
