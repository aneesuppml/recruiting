class AddInterviewDetailsToInterviews < ActiveRecord::Migration[7.2]
  def change
    add_column :interviews, :coding_link, :string
    add_column :interviews, :language, :string
    add_column :interviews, :code, :text
    add_column :interviews, :notes, :text
    add_column :interviews, :execution_history, :jsonb, default: {}, null: false
    add_column :interviews, :ratings, :jsonb, default: { problemSolving: 0, coding: 0, communication: 0, overall: 0 }, null: false
  end
end
