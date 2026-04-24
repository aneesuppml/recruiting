class AddDurationToInterviews < ActiveRecord::Migration[7.2]
  def change
    add_column :interviews, :duration_minutes, :integer
  end
end
