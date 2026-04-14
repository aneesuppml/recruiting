# frozen_string_literal: true

class AddOnboardingFieldsToCandidates < ActiveRecord::Migration[7.2]
  def change
    add_column :candidates, :current_step, :integer, default: 1, null: false
    add_column :candidates, :onboarding_completed, :boolean, default: false, null: false
    add_column :candidates, :profile_completion, :integer, default: 0, null: false
    add_column :candidates, :profile_strength_score, :decimal, precision: 5, scale: 2, default: 0.0
    add_column :candidates, :github_url, :string
    add_column :candidates, :portfolio_url, :string
    add_column :candidates, :resume_data, :jsonb, default: {}
    add_column :candidates, :experience, :jsonb, default: []
    add_column :candidates, :preferences, :jsonb, default: {}
    add_column :candidates, :summary, :text

    add_index :candidates, :onboarding_completed
  end
end