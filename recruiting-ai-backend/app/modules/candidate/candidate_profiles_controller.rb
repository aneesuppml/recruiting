# frozen_string_literal: true

class CandidateProfilesController < ApplicationController
  include CandidateAuthenticatable

  before_action :set_candidate

  def show
    render json: {
      candidate: @candidate.as_json(except: [:password_digest]).merge(
        profile_picture_url: @candidate.profile_picture.attached? ? url_for(@candidate.profile_picture) : nil,
        resume_url:          @candidate.resume_file.attached? ? url_for(@candidate.resume_file) : @candidate.resume_url
      )
    }
  end

  def update
    candidate = CandidateService.new.update_profile(@candidate, profile_params)
    render json: { candidate: candidate.as_json(except: [:password_digest]) }
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def upload_resume
    return render json: { error: "No file provided" }, status: :bad_request unless params[:resume_file].present?

    candidate = CandidateService.new.upload_resume(@candidate, params[:resume_file])
    render json: {
      message: "Resume uploaded",
      url:     url_for(candidate.resume_file),
      skills:  candidate.skills || []
    }
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def upload_profile_picture
    return render json: { error: "No file provided" }, status: :bad_request unless params[:profile_picture].present?

    candidate = CandidateService.new.upload_profile_picture(@candidate, params[:profile_picture])
    render json: { message: "Picture uploaded", url: url_for(candidate.profile_picture) }
  end

  # Merged from CandidateResumeController (recruiter-side resume parse)
  def parse_resume
    result = CandidateService.new.parse_resume(
      @candidate,
      params[:resume_text] || @candidate.resume_url || @candidate.resume_text
    )
    render json: result
  end

  private

  def set_candidate
    @candidate = Candidate.find(params[:candidate_id])
    unless current_candidate == @candidate
      render json: { error: "Forbidden" }, status: :forbidden
    end
  end

  def profile_params
    params.require(:candidate).permit(
      :name, :phone, :location, :summary,
      :linkedin_url, :github_url, :portfolio_url,
      skills: [], experience: [], preferences: {}
    )
  end
end
