# frozen_string_literal: true

module SuperAdmin
  class CompaniesController < BaseController
    before_action :set_company, only: %i[update]

    def index
      render json: SuperAdminService.new.companies_with_admins
    end

    def create
      company = SuperAdminService.new.create_company(company_params)
      render json: SuperAdminService.new.company_json(company), status: :created
    rescue AppError => e
      render_error(e.message, e.status)
    end

    def update
      SuperAdminService.new.update_company(@company, company_params)
      render json: SuperAdminService.new.company_json(@company)
    rescue AppError => e
      render_error(e.message, e.status)
    end

    private

    def set_company
      @company = Company.find(params[:id])
    end

    def company_params
      params.require(:company).permit(
        :name, :domain, :active, :status,
        :company_size, :industry,
        :address_line1, :address_line2, :city, :state, :country,
        :postal_code, :contact_email, :contact_phone
      )
    end
  end
end
