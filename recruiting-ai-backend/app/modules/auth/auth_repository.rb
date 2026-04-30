# frozen_string_literal: true

# AuthRepository — all User/Company DB queries for auth flows.
class AuthRepository
  def find_user_by_email(email)
    User.find_by(email: email)
  end

  def find_company_by_id(id)
    Company.find_by(id: id)
  end

  def find_company_by_admin_user(user_id)
    return nil unless Company.column_names.include?("admin_user_id")

    Company.find_by(admin_user_id: user_id)
  end

  def create_company(attrs)
    existing = Company.column_names
    Company.new(attrs.select { |k, _| existing.include?(k.to_s) })
  end

  def update_company_admin(company, user_id)
    return unless Company.column_names.include?("admin_user_id")
    return unless company.admin_user_id.nil?

    company.update!(admin_user_id: user_id)
  end
end
