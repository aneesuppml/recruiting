# frozen_string_literal: true

class CompanyUsersController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_company
  before_action :require_can_manage_company_users!
  before_action :authorize_company

  def index
    users = @company.users
    service = CompanyService.new
    render json: users.map { |u| service.company_user_json(u) }
  end

  def create
    user = CompanyService.new.add_user(@company, user_params, params[:role])
    render json: CompanyService.new.company_user_json(user), status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  private

  def set_company
    @company = Company.find(params[:company_id])
  end

  def authorize_company
    unless current_user.company_id == @company.id && (current_user.admin? || current_user.recruiter?)
      render json: { error: "Forbidden" }, status: :forbidden
    end
  end

  def user_params
    params.require(:user).permit(:email, :password, :password_confirmation)
  end
end
