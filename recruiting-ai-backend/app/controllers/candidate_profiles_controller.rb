# frozen_string_literal: true

class CandidateProfilesController < ApplicationController
  include CandidateAuthenticatable

  before_action :set_candidate

  def show
    render json: {
      candidate: @candidate.as_json(
        except: [:password_digest]
      ).merge({
        profile_picture_url: @candidate.profile_picture.attached? ? url_for(@candidate.profile_picture) : nil,
        resume_url: @candidate.resume_file.attached? ? url_for(@candidate.resume_file) : @candidate.resume_url
      })
    }
  end

  def update
    if @candidate.update(profile_params)
      @candidate.compute_profile_completion!
      render json: { candidate: @candidate.as_json(except: [:password_digest]) }
    else
      render json: { errors: @candidate.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def upload_resume
    if params[:resume_file].present?
      @candidate.resume_file.attach(params[:resume_file])
      
      file = params[:resume_file].tempfile
      begin
        text = file.read.to_s
        skills = ResumeParserService.extract_skills(text)
        @candidate.update!(resume_text: text, skills: skills) if text.present?
      rescue => e
        # ignore parse errors
      end
      
      @candidate.compute_profile_completion!
      render json: { 
        message: "Resume uploaded", 
        url: url_for(@candidate.resume_file),
        skills: @candidate.skills || []
      }
    else
      render json: { error: "No file provided" }, status: :bad_request
    end
  end

  def upload_profile_picture
    if params[:profile_picture].present?
      @candidate.profile_picture.attach(params[:profile_picture])
      render json: { 
        message: "Picture uploaded", 
        url: url_for(@candidate.profile_picture)
      }
    else
      render json: { error: "No file provided" }, status: :bad_request
    end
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
      :name, :phone, :location, :summary, :linkedin_url, :github_url, :portfolio_url,
      skills: [], experience: [], preferences: {}
    )
  end
end
