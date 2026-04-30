# frozen_string_literal: true

# CompanyRepository — DB queries scoped to Company domain.
class CompanyRepository
  def all
    Company.all
  end

  def by_admin_user(user_id)
    Company.where(admin_user_id: user_id)
  end

  def by_company_id(company_id)
    Company.where(id: company_id)
  end

  def find!(id)
    Company.find(id)
  end

  def column_names
    Company.column_names
  end

  def filter_to_existing_columns(attrs)
    attrs.select { |k, _| Company.column_names.include?(k.to_s) }
  end

  def users_for_company(company)
    company.users
  end
end
