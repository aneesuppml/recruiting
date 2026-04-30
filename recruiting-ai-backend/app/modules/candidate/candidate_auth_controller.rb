# frozen_string_literal: true

class CandidateAuthController < ApplicationController
  def signup
    result = CandidateService.new.register(candidate_signup_params)
    render json: result, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def login
    result = CandidateService.new.login(
      email:    params[:candidate][:email],
      password: params[:candidate][:password]
    )
    render json: result
  rescue AppError => e
    render_error(e.message, e.status)
  end

  private

  def candidate_signup_params
    params.require(:candidate).permit(
      :name, :email, :phone, :password, :password_confirmation,
      :location, skills: []
    )
  end
end
