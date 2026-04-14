import { Link } from "react-router-dom";
import { CheckCircle2, Briefcase, LayoutDashboard, Star } from "lucide-react";

/**
 * OnboardingComplete
 *
 * Shown after all 4 steps are submitted successfully.
 *
 * Props:
 *   profileCompletion     – integer 0-100
 *   profileStrengthScore  – float 0-100
 *   candidateName         – string
 */
export function OnboardingComplete({
  profileCompletion = 0,
  profileStrengthScore = 0,
  candidateName = "there",
}) {
  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center">
      {/* Success icon */}
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
        <CheckCircle2 className="h-9 w-9 text-green-600" />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          You're all set, {candidateName.split(" ")[0]}! 🎉
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Your candidate profile is ready. Start browsing jobs and applying in seconds.
        </p>
      </div>

      {/* Completion metrics */}
      <div className="flex w-full max-w-xs flex-col gap-3">
        {/* Profile completion */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700">Profile completion</span>
            <span className="font-bold text-blue-600">{profileCompletion}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-700"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
        </div>

        {/* Profile strength */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1 font-medium text-gray-700">
              <Star className="h-4 w-4 text-amber-500" />
              Profile strength
            </span>
            <span className="font-bold text-amber-600">{Math.round(profileStrengthScore)}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-700"
              style={{ width: `${profileStrengthScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* CTA links */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/candidate/jobs"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Briefcase className="h-4 w-4" />
          Browse jobs
        </Link>
        <Link
          to="/candidate/dashboard"
          className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          <LayoutDashboard className="h-4 w-4" />
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}