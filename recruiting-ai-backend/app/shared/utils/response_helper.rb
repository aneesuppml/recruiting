# frozen_string_literal: true

# ResponseHelper standardises all JSON responses across every controller.
# Include it in ApplicationController so all controllers inherit it.
#
# Success shape:  { success: true,  data: <payload>, message: <string> }
# Error shape:    { success: false, error: <string> }
module ResponseHelper
  # Renders a 2xx success response.
  #
  # @param data    [Object]  The payload to include under the `data` key.
  # @param message [String]  Human-readable result summary.
  # @param status  [Symbol]  HTTP status symbol (default :ok → 200).
  def render_success(data = nil, message = "Success", status = :ok)
    render json: { success: true, data: data, message: message }, status: status
  end

  # Renders an error response.
  #
  # @param message [String]  Human-readable error description.
  # @param status  [Symbol]  HTTP status symbol (default :unprocessable_entity → 422).
  def render_error(message = "An error occurred", status = :unprocessable_entity)
    render json: { success: false, error: message }, status: status
  end
end
