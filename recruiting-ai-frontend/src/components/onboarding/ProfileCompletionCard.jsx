import { Link } from "react-router-dom";
import { Star, User } from "lucide-react";

/**
 * ProfileCompletionCard
 *
 * A small reusable card showing profile completion % and strength score.
 * Placed in the CandidateLayout sidebar or at the top of candidate pages.
 *
 * Props:
 *   profileCompletion     – integer 0–100
 *   profileStrengthScore  – float 0–100
 *   compact               – bool (renders a narrower version)
 */
export function ProfileCompletionCard({
  profileCompletion = 0,
  profileStrengthScore = 0,
  compact = false,
}) {
  if (compact) {
    return (
      <Link
        to="/candidate/onboarding"
        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs shadow-sm hover:border-blue-300"
      >
        <User className="h-4 w-4 text-blue-600" />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700">Profile</span>
            <span className="font-bold text-blue-600">{profileCompletion}%</span>
          </div>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-gray-900">Profile overview</h3>

      {/* Completion */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Completion</span>
          <span className="font-bold text-blue-600">{profileCompletion}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{ width: `${profileCompletion}%` }}
          />
        </div>
      </div>

      {/* Strength */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-gray-600">
            <Star className="h-3.5 w-3.5 text-amber-500" />
            Strength
          </span>
          <span className="font-bold text-amber-600">{Math.round(profileStrengthScore)}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-500"
            style={{ width: `${profileStrengthScore}%` }}
          />
        </div>
      </div>

      <Link
        to="/candidate/onboarding"
        className="block w-full rounded-lg bg-blue-600 py-1.5 text-center text-xs font-medium text-white hover:bg-blue-700"
      >
        {profileCompletion < 100 ? "Complete profile" : "Update profile"}
      </Link>
    </div>
  );
}