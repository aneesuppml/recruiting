# frozen_string_literal: true

# CompanyService — business logic for company CRUD, user management, and role assignment.
# Extracted from CompaniesController and CompanyUsersController.
class CompanyService
  def initialize
    @repo = CompanyRepository.new
  end

  # Creates a new company owned by the given user.
  def create(user, params)
    attrs = params.to_h.symbolize_keys
    company_name = attrs.delete(:company_name) || attrs.delete(:name)

    company_attrs = @repo.filter_to_existing_columns(
      attrs.merge(
        name:          company_name,
        admin_user_id: user.id,
        status:        "pending",
        active:        false
      )
    )

    company = Company.new(company_attrs)
    raise AppError.new(company.errors.full_messages.join(", "), :unprocessable_entity) unless company.save

    ensure_default_roles
    assign_admin_role(user)
    company
  end

  # Updates an existing company.
  def update(company, params)
    update_attrs = @repo.filter_to_existing_columns(params.to_h)
    raise AppError.new(company.errors.full_messages.join(", "), :unprocessable_entity) unless company.update(update_attrs)

    company
  end

  # Adds a user to a company with an optional role.
  def add_user(company, user_params, role_name)
    user = company.users.build(user_params.to_h)
    raise AppError.new(user.errors.full_messages.join(", "), :unprocessable_entity) unless user.save

    assign_role(user, role_name)
    user
  end

  def user_json(user)
    {
      id:             user.id,
      email:          user.email,
      name:           user.name,
      company_id:     user.company_id,
      roles:          user.role_names,
      company_status: user.company&.status
    }
  end

  def user_json_for_active_company(user, company)
    {
      id:                user.id,
      email:             user.email,
      name:              user.name,
      company_id:        user.company_id,
      active_company_id: company.id,
      roles:             user.role_names,
      company_status:    company.status
    }
  end

  def company_user_json(user)
    {
      id:         user.id,
      email:      user.email,
      company_id: user.company_id,
      roles:      user.roles.pluck(:name)
    }
  end

  private

  def ensure_default_roles
    ["Super Admin", "Admin", "Recruiter", "Hiring Manager", "Interviewer"].each do |name|
      Role.find_or_create_by!(name: name)
    end
  end

  def assign_admin_role(user)
    admin_role = Role.find_by!(name: "Admin")
    Membership.find_or_create_by!(user: user, role: admin_role)
  end

  def assign_role(user, role_name)
    return unless role_name.present?

    role = Role.find_by(name: role_name)
    Membership.create!(user: user, role: role) if role && ["Admin", "Recruiter", "Hiring Manager", "Interviewer"].include?(role_name)
  end
end
