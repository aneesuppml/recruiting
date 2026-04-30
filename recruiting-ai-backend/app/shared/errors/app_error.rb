# frozen_string_literal: true

# AppError is the single error class used across all modules.
# Raise it anywhere with a message and an HTTP status symbol.
# ApplicationController catches it globally via rescue_from.
#
# Usage:
#   raise AppError.new("Not authorized", :unauthorized)
#   raise AppError.new("Record not found", :not_found)
#   raise AppError                               # → 500 with default message
class AppError < StandardError
  attr_reader :status

  def initialize(message = "Something went wrong", status = :internal_server_error)
    super(message)
    @status = status
  end
end
