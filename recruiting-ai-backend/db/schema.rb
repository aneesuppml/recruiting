# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.2].define(version: 2026_04_15_130408) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "applications", force: :cascade do |t|
    t.bigint "user_id"
    t.bigint "job_id", null: false
    t.bigint "candidate_id", null: false
    t.string "status", default: "applied", null: false
    t.datetime "applied_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "resume_url"
    t.text "cover_note"
    t.decimal "ai_score", precision: 5, scale: 2
    t.string "parsed_skills", default: [], array: true
    t.index ["candidate_id"], name: "index_applications_on_candidate_id"
    t.index ["job_id", "candidate_id"], name: "index_applications_on_job_id_and_candidate_id", unique: true
    t.index ["job_id"], name: "index_applications_on_job_id"
    t.index ["user_id"], name: "index_applications_on_user_id"
  end

  create_table "candidates", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.string "phone"
    t.string "resume_url"
    t.string "linkedin_url"
    t.string "status", default: "new", null: false
    t.bigint "company_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.text "resume_text"
    t.string "skills", default: [], array: true
    t.decimal "ai_match_score", precision: 5, scale: 2
    t.string "password_digest"
    t.string "location"
    t.integer "current_step", default: 1, null: false
    t.boolean "onboarding_completed", default: false, null: false
    t.integer "profile_completion", default: 0, null: false
    t.decimal "profile_strength_score", precision: 5, scale: 2, default: "0.0"
    t.string "github_url"
    t.string "portfolio_url"
    t.jsonb "resume_data", default: {}
    t.jsonb "experience", default: []
    t.jsonb "preferences", default: {}
    t.text "summary"
    t.index ["company_id", "email"], name: "index_candidates_on_company_id_and_email"
    t.index ["company_id"], name: "index_candidates_on_company_id"
    t.index ["email"], name: "index_candidates_on_email_when_external", unique: true, where: "(company_id IS NULL)"
    t.index ["onboarding_completed"], name: "index_candidates_on_onboarding_completed"
  end

  create_table "companies", force: :cascade do |t|
    t.string "name", null: false
    t.string "domain"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "active", default: true, null: false
    t.string "status", default: "active", null: false
    t.string "company_size"
    t.string "industry"
    t.string "address_line1"
    t.string "address_line2"
    t.string "city"
    t.string "state"
    t.string "country"
    t.string "postal_code"
    t.string "contact_email"
    t.string "contact_phone"
    t.bigint "admin_user_id"
    t.index ["active"], name: "index_companies_on_active"
    t.index ["admin_user_id"], name: "index_companies_on_admin_user_id"
    t.index ["domain"], name: "index_companies_on_domain", unique: true
    t.index ["status"], name: "index_companies_on_status"
  end

  create_table "feedbacks", force: :cascade do |t|
    t.bigint "interview_id", null: false
    t.integer "rating", null: false
    t.text "strengths"
    t.text "weaknesses"
    t.string "recommendation", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["interview_id"], name: "index_feedbacks_on_interview_id"
  end

  create_table "interviews", force: :cascade do |t|
    t.bigint "application_id", null: false
    t.string "round_type", null: false
    t.bigint "interviewer_id"
    t.datetime "scheduled_at", null: false
    t.string "status", default: "scheduled", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "meeting_link"
    t.index ["application_id"], name: "index_interviews_on_application_id"
    t.index ["interviewer_id"], name: "index_interviews_on_interviewer_id"
  end

  create_table "jobs", force: :cascade do |t|
    t.string "title", null: false
    t.text "description", null: false
    t.string "status", default: "draft", null: false
    t.string "department"
    t.string "location"
    t.bigint "company_id", null: false
    t.bigint "created_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "experience_level"
    t.string "required_skills", default: [], array: true
    t.index ["company_id"], name: "index_jobs_on_company_id"
    t.index ["created_by_id"], name: "index_jobs_on_created_by_id"
  end

  create_table "memberships", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "role_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["role_id"], name: "index_memberships_on_role_id"
    t.index ["user_id", "role_id"], name: "index_memberships_on_user_id_and_role_id", unique: true
    t.index ["user_id"], name: "index_memberships_on_user_id"
  end

  create_table "roles", force: :cascade do |t|
    t.string "name", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_roles_on_name", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "password_digest", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "company_id"
    t.string "name"
    t.index ["company_id"], name: "index_users_on_company_id"
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "applications", "candidates"
  add_foreign_key "applications", "jobs"
  add_foreign_key "applications", "users"
  add_foreign_key "candidates", "companies"
  add_foreign_key "companies", "users", column: "admin_user_id"
  add_foreign_key "feedbacks", "interviews"
  add_foreign_key "interviews", "applications"
  add_foreign_key "interviews", "users", column: "interviewer_id"
  add_foreign_key "jobs", "companies"
  add_foreign_key "jobs", "users", column: "created_by_id"
  add_foreign_key "memberships", "roles"
  add_foreign_key "memberships", "users"
  add_foreign_key "users", "companies"
end
