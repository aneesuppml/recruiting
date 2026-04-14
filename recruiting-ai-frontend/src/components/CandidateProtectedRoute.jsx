import { Navigate, useLocation } from "react-router-dom";
import { useCandidateAuthContext } from "../context/CandidateAuthContext";

export function CandidateProtectedRoute({ children }) {

  const { isCandidateAuthenticated, loading, candidate } = useCandidateAuthContext();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }



  // If authenticated but candidate object is somehow missing ID (shouldn't happen, but defensive)
  // or if not authenticated, redirect to login.
  if (!isCandidateAuthenticated || !candidate?.id) {
    // Store the attempted path, including any dynamic parts like candidateId, if available.
    const redirectTo = candidate?.id ? `/candidate/${candidate.id}/dashboard` : "/candidate/login";
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return children;
}
