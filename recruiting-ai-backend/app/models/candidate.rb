# frozen_string_literal: true

class Candidate < ApplicationRecord
  has_secure_password validations: false

  has_one_attached :profile_picture
  has_one_attached :resume_file

  belongs_to :company, optional: true
  has_many :applications, dependent: :destroy
  has_many :jobs, through: :applications

  validates :name, presence: true
  validates :email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :email, uniqueness: { case_sensitive: false, conditions: -> { where(company_id: nil) } }, if: -> { company_id.nil? }
  validates :status, presence: true
  validates :password, presence: true, on: :create, if: -> { company_id.nil? }
  validates :password, length: { minimum: 6 }, confirmation: true, if: -> { password.present? }
  validates :current_step, numericality: { only_integer: true, in: 1..4 }, allow_nil: true
  validates :profile_completion, numericality: { only_integer: true, in: 0..100 }, allow_nil: true

  scope :external, -> { where(company_id: nil) }
  scope :with_resume_parsed, -> { where.not(resume_text: [nil, ""]) }
  scope :by_ai_score, -> { order(ai_match_score: :desc) }
  scope :onboarding_complete, -> { where(onboarding_completed: true) }
  scope :onboarding_incomplete, -> { where(onboarding_completed: false) }

  ONBOARDING_STEPS = 4

  # Compute and persist profile completion percentage + strength score.
  def compute_profile_completion!
    score = 0
    score += 20 if name.present?
    score += 10 if phone.present?
    score += 10 if location.present?
    score += 20 if resume_url.present? || resume_text.present?
    score += 15 if skills.present? && skills.any?
    score += 10 if linkedin_url.present? || github_url.present?
    score += 15 if preferences.present? && preferences.any?

    strength = compute_strength_score
    update_columns(
      profile_completion: score.clamp(0, 100),
      profile_strength_score: strength
    )
  end

  private

  def compute_strength_score
    pts = 0.0
    pts += 20 if resume_url.present? || resume_text.present?
    pts += 20 if skills.present? && skills.size >= 3
    pts += 20 if linkedin_url.present?
    pts += 20 if github_url.present? || portfolio_url.present?
    pts += 10 if experience.present? && Array(experience).any?
    pts += 10 if preferences.present? && preferences.any?
    pts.clamp(0, 100)
  end
end
