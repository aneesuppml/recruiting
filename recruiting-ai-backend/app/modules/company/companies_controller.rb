# frozen_string_literal: true

class CompaniesController < ApplicationController
  include Authenticatable
  include CompanyScope
  include Authorizable

  before_action :set_company, only: %i[show update]
  before_action :authorize_company, only: %i[show update]
  before_action :require_can_view_companies!, only: %i[index show]
  before_action :require_can_create_company!, only: %i[create]
  before_action :require_can_update_company!, only: %i[update]

  def status
    company = current_company
    unless company
      render json: { error: "Company context required" }, status: :forbidden
      return
    end

    render json: {
      company: company.as_json(
        only: %i[
          id name domain company_size industry
          address_line1 address_line2 city state country postal_code
          contact_email contact_phone status active created_at updated_at
        ]
      ),
      admin_user: {
        name:  company.admin_user&.name || current_user.name,
        email: company.admin_user&.email || current_user.email
      }
    }
  end

  def index
    if current_user.super_admin?
      render json: Company.all and return
    end

    if current_user.admin? && Company.column_names.include?("admin_user_id")
      render json: Company.where(admin_user_id: current_user.id) and return
    end

    render json: Company.where(id: current_user.company_id)
  end

  def show
    render json: @company
  end

  def create
    # Guard: only the logged-in admin may be assigned
    attempted_admin_id = params.dig(:company, :admin_id) ||
                         params.dig(:company, :owner_id)  ||
                         params.dig(:company, :admin_user_id)

    if attempted_admin_id.present? && attempted_admin_id.to_i != current_user.id
      render json: { error: "Forbidden: only the logged-in admin can be assigned" }, status: :forbidden
      return
    end

    company = CompanyService.new.create(current_user, company_params)
    render json: {
      company: company,
      user:    CompanyService.new.user_json_for_active_company(current_user, company),
      pending: true,
      message: "Account Pending Approval"
    }, status: :created
  rescue AppError => e
    render_error(e.message, e.status)
  end

  def update
    CompanyService.new.update(@company, company_params)
    render json: @company
  rescue AppError => e
    render_error(e.message, e.status)
  end

  private

  def set_company
    @company = Company.find(params[:id])
  end

  def authorize_company
    return if current_user.super_admin?

    if current_user.admin? && Company.column_names.include?("admin_user_id")
      return if @company.admin_user_id == current_user.id
    end

    return if current_user.company_id == @company.id

    render json: { error: "Forbidden" }, status: :forbidden
  end

  def company_params
    permitted = %i[
      company_name name domain company_size industry
      address_line1 address_line2 city state country postal_code
      contact_email contact_phone
    ]
    permitted.concat(%i[active status]) if current_user.super_admin?
    params.require(:company).permit(permitted)
  end
end
