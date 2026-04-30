# frozen_string_literal: true

module SuperAdmin
  class UsersController < BaseController
    def index
      service = SuperAdminService.new
      render json: service.users_list.map { |u| service.user_json(u) }
    end
  end
end
