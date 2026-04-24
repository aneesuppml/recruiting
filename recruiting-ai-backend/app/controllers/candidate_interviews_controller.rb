# frozen_string_literal: true

class CandidateInterviewsController < ApplicationController
  include CandidateAuthenticatable

  before_action :set_interview, only: %i[show update_code]

  def index
    interviews = Interview.joins(application: :job)
                          .where(applications: { candidate_id: current_candidate.id })
                          .order(scheduled_at: :desc)
                          
    render json: interviews.as_json(
      only: %i[id round_type scheduled_at status meeting_link],
      include: { 
        application: { 
          only: %i[id status], 
          include: { job: { only: %i[id title] } } 
        } 
      }
    )
  end

  def show
    render json: @interview.as_json(
      only: %i[id round_type scheduled_at status meeting_link coding_link language code execution_history]
    )
  end

  def update_code
    if @interview.update(candidate_code_params)
      render json: { success: true, message: 'Code auto-saved.' }
    else
      render json: { errors: @interview.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def set_interview
    # Candidates can only access interviews connected to their applications
    @interview = Interview.joins(:application).find_by!(
      id: params[:id],
      applications: { candidate_id: current_candidate.id }
    )
  end

  def candidate_code_params
    params.require(:interview).permit(:code, :language, execution_history: [])
  end
end
