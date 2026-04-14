import { Navigate, useLocation } from "react-router-dom";
import { useCandidateAuthContext } from "../context/CandidateAuthContext";

/**
 * OnboardingGuard
 *
 * Wraps candidate-protected routes that require onboarding to be completed.
 *
 * Rules:
 *  - If not authenticated        → handled by CandidateProtectedRoute (outer wrapper)
 *  - If onboarding_completed     → render children normally


 *  - If onboarding NOT completed → redirect to /candidate/:candidateId/onboarding
 *                                  (except when already on an onboarding path)
 *
 * This component is placed INSIDE CandidateProtectedRoute so we know
 * the candidate is authenticated before checking onboarding status.
 */
export function OnboardingGuard({ children }) {
  const { candidate, loading } = useCandidateAuthContext();
  const location = useLocation();
  const candidateId = candidate?.id; // Get candidate ID

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // If candidateId is missing, something is wrong with auth; fall back to general login redirect.
  if (!candidateId) {
    return <Navigate to="/candidate/login" replace />;
  }

  // Skip guard on the onboarding page itself to avoid redirect loop.

  // Checks if the current path starts with /candidate/:candidateId/onboarding
  const isOnboardingPath = location.pathname.startsWith(`/candidate/${candidateId}/onboarding`);

  if (isOnboardingPath) {
    return children;
  }

  // If onboarding is incomplete, redirect to onboarding wizard.
  if (candidate && candidate.onboarding_completed === false) {
    return (
      <Navigate

        to={`/candidate/${candidateId}/onboarding`}
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
}