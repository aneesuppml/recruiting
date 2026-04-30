# frozen_string_literal: true

# AuthService — all business logic for signup and login.
# Controllers call this; no ActiveRecord queries live here directly.
class AuthService
  def initialize
    @repo = AuthRepository.new
  end

  # Registers a new company + admin user.
  # Returns a hash ready for JSON serialization.
  # Raises AppError on validation failure.
  def register(params)
    attrs = params.to_h.symbolize_keys

    company_attrs = extract_company_attrs(attrs)
    user_attrs    = attrs # remaining keys after deletion

    company = @repo.create_company(company_attrs)
    raise AppError.new(company.errors.full_messages.join(", "), :unprocessable_entity) unless company.save

    user = User.new(user_attrs)
    user.company_id = company.id

    unless user.save
      company.destroy
      raise AppError.new(user.errors.full_messages.join(", "), :unprocessable_entity)
    end

    ensure_default_roles
    assign_admin_role(user)
    @repo.update_company_admin(company, user.id)

    token = JwtService.encode({ user_id: user.id })
    { user: user_json(user), token: token, pending: true, message: "Account Pending Approval" }
  end

  # Authenticates an existing user.
  # Returns a hash ready for JSON serialization.
  # Raises AppError on auth failure or rejected company.
  def login(email:, password:)
    user = @repo.find_user_by_email(email)
    raise AppError.new("Invalid email or password", :unauthorized) unless user&.authenticate(password)

    active_company = resolve_company_for_user(user)
    raise AppError.new("Account Rejected", :forbidden) if active_company&.status == "rejected"

    token = JwtService.encode({ user_id: user.id })
    { user: user_json(user, active_company), token: token }
  end

  private

  # Pulls company-related keys out of signup params (mutates attrs hash).
  def extract_company_attrs(attrs)
    {
      name:          attrs.delete(:company_name),
      domain:        attrs.delete(:domain),
      company_size:  attrs.delete(:company_size),
      industry:      attrs.delete(:industry),
      address_line1: attrs.delete(:address_line1),
      address_line2: attrs.delete(:address_line2),
      city:          attrs.delete(:city),
      state:         attrs.delete(:state),
      country:       attrs.delete(:country),
      postal_code:   attrs.delete(:postal_code),
      contact_email: attrs.delete(:contact_email),
      contact_phone: attrs.delete(:contact_phone),
      status:        "pending",
      active:        false
    }
  end

  def resolve_company_for_user(user)
    if Company.column_names.include?("admin_user_id") && user.admin?
      company = @repo.find_company_by_id(user.company_id) if user.company_id.present?
      company ||= @repo.find_company_by_admin_user(user.id)
      company
    else
      user.company
    end
  end

  def user_json(user, company = nil)
    company ||= resolve_company_for_user(user)
    {
      id:                user.id,
      email:             user.email,
      name:              user.name,
      company_id:        user.company_id,
      active_company_id: company&.id || user.company_id,
      roles:             user.role_names,
      company_status:    company&.status
    }
  end

  def ensure_default_roles
    ["Super Admin", "Admin", "Recruiter", "Hiring Manager", "Interviewer"].each do |name|
      Role.find_or_create_by!(name: name)
    end
  end

  def assign_admin_role(user)
    admin_role = Role.find_by!(name: "Admin")
    Membership.find_or_create_by!(user: user, role: admin_role)
  end
end
