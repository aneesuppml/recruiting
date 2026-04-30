# frozen_string_literal: true

# AppLogger provides structured, JSON-formatted log output via Rails.logger.
# Include in controllers or services where contextual logging is needed.
#
# Usage:
#   include AppLogger
#
#   log_info("User signed in", user_id: user.id, ip: request.remote_ip)
#   log_error("Resume parse failed", e, candidate_id: candidate.id)
module AppLogger
  # Logs an informational message with optional key/value context.
  #
  # @param message [String]
  # @param context [Hash]   Arbitrary key/value pairs appended to the log entry.
  def log_info(message, context = {})
    Rails.logger.info({ message: message, **context }.to_json)
  end

  # Logs an error with optional exception details and key/value context.
  #
  # @param message [String]
  # @param error   [Exception, nil]
  # @param context [Hash]
  def log_error(message, error = nil, context = {})
    Rails.logger.error(
      {
        message: message,
        error: error&.message,
        backtrace: error&.backtrace&.first(5),
        **context
      }.to_json
    )
  end

  # Logs a warning message.
  #
  # @param message [String]
  # @param context [Hash]
  def log_warn(message, context = {})
    Rails.logger.warn({ message: message, **context }.to_json)
  end
end
