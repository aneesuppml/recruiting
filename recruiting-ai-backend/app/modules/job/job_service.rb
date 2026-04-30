# frozen_string_literal: true

# JobService — business logic for job management and top-candidate scoring.
class JobService
  def initialize
    @repo = JobRepository.new
  end

  def list(company, filters)
    @repo.find_by_company(company, filters)
  end

  def create(company, params, user)
    job = @repo.build_for_company(company, params.to_h, user)
    raise AppError.new(job.errors.full_messages.join(", "), :unprocessable_entity) unless job.save

    job
  end

  def update(job, params)
    raise AppError.new(job.errors.full_messages.join(", "), :unprocessable_entity) unless job.update(params.to_h)

    job
  end

  # Ranks candidates for a job by AI match score.
  # Computes missing scores on the fly and persists them.
  def top_candidates(job)
    candidate_ids = job.applications.pluck(:candidate_id).uniq
    candidates    = Candidate.where(id: candidate_ids).with_resume_parsed.by_ai_score

    candidates.map do |c|
      score = c.ai_match_score
      score = ResumeParserService.compute_match_score(c, job) if score.blank?
      c.update_column(:ai_match_score, score) if score.present? && c.ai_match_score != score
      c.as_json.merge("ai_match_score" => score)
    end.sort_by { |h| -(h["ai_match_score"].to_f) }
  end
end
