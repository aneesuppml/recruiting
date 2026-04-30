# frozen_string_literal: true

class AuthController < ApplicationController
  def signup
    result = AuthService.new.register(signup_params)
    render json: result, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def login
    result = AuthService.new.login(
      email:    login_params[:email],
      password: login_params[:password]
    )
    render json: result
  rescue AppError => e
    render_error(e.message, e.status)
  end

  private

  def signup_params
    params.require(:user).permit(
      :name, :email, :password, :password_confirmation,
      :company_name, :domain, :company_size, :industry,
      :address_line1, :address_line2, :city, :state, :country,
      :postal_code, :contact_email, :contact_phone
    )
  end

  def login_params
    params.require(:user).permit(:email, :password)
  end
end
