# frozen_string_literal: true

# BaseValidator is the parent class for all custom validator objects.
# Subclass it per domain (e.g. CandidateValidator, JobValidator).
#
# Usage:
#   class CandidateValidator < BaseValidator
#     def valid?
#       params[:name].present? && params[:email].present?
#     end
#   end
#
#   validator = CandidateValidator.new(params)
#   raise AppError.new(validator.error_message, :unprocessable_entity) unless validator.valid?
class BaseValidator
  attr_reader :params, :errors

  def initialize(params)
    @params = params
    @errors = []
  end

  # Override in subclasses. Return true if params are valid.
  def valid?
    raise NotImplementedError, "#{self.class}#valid? must be implemented"
  end

  # Returns a single comma-joined error string suitable for AppError.
  def error_message
    errors.join(", ")
  end
end
