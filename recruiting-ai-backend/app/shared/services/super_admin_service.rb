# frozen_string_literal: true

# SuperAdminService — business logic for super-admin company management.
class SuperAdminService
  # Builds company list with admin user details for the index view.
  def companies_with_admins
    companies  = Company.order(created_at: :desc)
    admin_role = Role.find_by!(name: "Admin")

    admin_by_company = User.joins(:memberships)
                           .where(memberships: { role_id: admin_role.id })
                           .select(:id, :name, :email, :company_id)
                           .index_by(&:company_id)

    companies.map do |company|
      admin = admin_by_company[company.id]
      company.as_json.merge(
        admin_user: admin ? { name: admin.name, email: admin.email } : nil
      )
    end
  end

  # Creates a company with status derived from active flag.
  def create_company(params)
    attrs         = params.to_h.symbolize_keys
    attrs[:status] ||= attrs[:active] ? "active" : "pending"
    attrs[:active]   = attrs[:status] == "active"

    existing = Company.column_names
    attrs    = attrs.select { |k, _| existing.include?(k.to_s) }

    company = Company.new(attrs)
    raise AppError.new(company.errors.full_messages.join(", "), :unprocessable_entity) unless company.save

    company
  end

  # Updates company status/active flag with consistent sync.
  def update_company(company, params)
    attrs = params.to_h.symbolize_keys

    if attrs.key?(:status)
      attrs[:active] = attrs[:status] == "active"
    elsif attrs.key?(:active)
      attrs[:status] =
        if attrs[:active]
          "active"
        else
          company.status == "pending" ? "pending" : "rejected"
        end
    end

    existing = Company.column_names
    attrs    = attrs.select { |k, _| existing.include?(k.to_s) }

    raise AppError.new(company.errors.full_messages.join(", "), :unprocessable_entity) unless company.update(attrs)

    company
  end

  # Builds the company JSON with associated admin user details.
  def company_json(company)
    admin_role = Role.find_by!(name: "Admin")
    admin_user = User.joins(:memberships)
                     .where(company_id: company.id, memberships: { role_id: admin_role.id })
                     .select(:name, :email)
                     .first

    company.as_json.merge(
      admin_user: admin_user ? { name: admin_user.name, email: admin_user.email } : nil
    )
  end

  def users_list
    User.includes(:company, :roles).order(created_at: :desc)
  end

  def user_json(user)
    {
      id:           user.id,
      email:        user.email,
      name:         user.name,
      company_id:   user.company_id,
      company_name: user.company&.name,
      roles:        user.roles.pluck(:name)
    }
  end

  def analytics_summary
    {
      total_companies:     Company.count,
      active_companies:    Company.where(active: true).count,
      total_users:         User.count,
      total_jobs:          Job.count,
      total_candidates:    Candidate.count,
      total_applications:  Application.count,
      total_interviews:    Interview.count
    }
  end
end
