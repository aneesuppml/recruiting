import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuthContext } from "./context/AuthContext";
import { getDefaultPathForUser } from "./lib/permissions";
import { CandidateAuthProvider, useCandidateAuthContext } from "./context/CandidateAuthContext";
import { OnboardingProvider } from "./context/OnboardingContext";
import { OnboardingGuard } from "./components/OnboardingGuard";
import { CandidateOnboarding } from "./pages/candidate/CandidateOnboarding";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleProtectedRoute } from "./components/RoleProtectedRoute";
import { CandidateProtectedRoute } from "./components/CandidateProtectedRoute";
import { PendingCompanyRoute } from "./components/PendingCompanyRoute";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { CandidateLayout } from "./components/CandidateLayout";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { PendingApproval } from "./pages/PendingApproval";
import { Dashboard } from "./pages/Dashboard";
import { Companies } from "./pages/Companies";
import { Users } from "./pages/Users";
import { Jobs } from "./pages/Jobs";
import { Candidates } from "./pages/Candidates";
import { Applications } from "./pages/Applications";
import { Interviews } from "./pages/Interviews";
import { Feedback } from "./pages/Feedback";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { Profile } from "./pages/Profile";
import { CandidateLogin } from "./pages/candidate/CandidateLogin";
import { CandidateSignup } from "./pages/candidate/CandidateSignup";
import { JobBoard } from "./pages/candidate/JobBoard";
import { JobDetails } from "./pages/candidate/JobDetails";
import { ApplyJob } from "./pages/candidate/ApplyJob";
import { CandidateDashboard } from "./pages/candidate/CandidateDashboard";
import CandidateProfile from "./pages/candidate/CandidateProfile";
import { ApplicationStatus } from "./pages/candidate/ApplicationStatus";
import { SuperAdminRoute } from "./components/SuperAdminRoute";
import { SuperAdminLayout } from "./components/SuperAdminLayout";
import { SuperAdminCompanies } from "./pages/super-admin/SuperAdminCompanies";
import { SuperAdminUsers } from "./pages/super-admin/SuperAdminUsers";
import { SuperAdminAnalytics } from "./pages/super-admin/SuperAdminAnalytics";
import { Profile as RecruiterProfile } from "./pages/Profile";
import { ProductLanding } from "./pages/ProductLanding";

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <Sidebar />
      <main className="min-h-screen bg-white pl-56 pt-14">
        <div className="p-6">{children}</div>
      </main>
    </>
  );
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuthContext();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-white"><div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" /></div>;
  if (isAuthenticated) return <Navigate to={getDefaultPathForUser(user)} replace />;
  return children;
}

function RootRoute() {
  const { isAuthenticated, loading, user } = useAuthContext();
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  if (!isAuthenticated) return <ProductLanding />;
  return <Navigate to={getDefaultPathForUser(user)} replace />;
}

function CandidatePublicRoute({ children }) {
  const { isCandidateAuthenticated, loading, candidate } = useCandidateAuthContext();
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  if (isCandidateAuthenticated && candidate?.id)
    return <Navigate to={`/candidate/${candidate.id}/dashboard`} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CandidateAuthProvider>
          <Routes>
            {/* Super Admin */}
            <Route
              path="/super-admin/companies"
              element={
                <ProtectedRoute>
                  <SuperAdminRoute>
                    <SuperAdminLayout><SuperAdminCompanies /></SuperAdminLayout>
                  </SuperAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/users"
              element={
                <ProtectedRoute>
                  <SuperAdminRoute>
                    <SuperAdminLayout><SuperAdminUsers /></SuperAdminLayout>
                  </SuperAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/analytics"
              element={
                <ProtectedRoute>
                  <SuperAdminRoute>
                    <SuperAdminLayout><SuperAdminAnalytics /></SuperAdminLayout>
                  </SuperAdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/profile"
              element={
                <ProtectedRoute>
                  <SuperAdminRoute>
                    <SuperAdminLayout><RecruiterProfile /></SuperAdminLayout>
                  </SuperAdminRoute>
                </ProtectedRoute>
              }
            />

            {/* Candidate-facing (job board, candidate auth, dashboard) */}
            <Route path="/candidate/jobs" element={<CandidateLayout><JobBoard /></CandidateLayout>} />
            <Route path="/candidate/jobs/:id" element={<CandidateLayout><JobDetails /></CandidateLayout>} />
            <Route path="/candidate/login" element={<CandidateLogin />} />
            <Route path="/candidate/signup" element={<CandidateSignup />} />
            {/* Onboarding wizard (protected — candidate must be logged in) */}
            <Route

              path="/candidate/:candidateId/onboarding"
              element={
                <CandidateProtectedRoute>
                  <OnboardingProvider>
                    <CandidateOnboarding />
                  </OnboardingProvider>
                </CandidateProtectedRoute>
              }
            />
            <Route
              path="/candidate/:candidateId/dashboard"
              element={
                <CandidateProtectedRoute>
                  <OnboardingGuard>
                    <CandidateLayout><CandidateDashboard /></CandidateLayout>
                  </OnboardingGuard>
                </CandidateProtectedRoute>
              }
            />
            <Route
              path="/candidate/:candidateId/profile"
              element={
                <CandidateProtectedRoute>
                  <OnboardingGuard>
                    <CandidateLayout><CandidateProfile /></CandidateLayout>
                  </OnboardingGuard>
                </CandidateProtectedRoute>
              }
            />
            <Route

              path="/candidate/:candidateId/applications/:id"
              element={
                <CandidateProtectedRoute>
                  <OnboardingGuard>
                    <CandidateLayout><ApplicationStatus /></CandidateLayout>
                  </OnboardingGuard>
                </CandidateProtectedRoute>
              }
            />
            <Route

              path="/candidate/:candidateId/apply/:jobId"
              element={
                <CandidateProtectedRoute>
                  <OnboardingGuard>
                    <CandidateLayout><ApplyJob /></CandidateLayout>
                  </OnboardingGuard>
                </CandidateProtectedRoute>
              }
            />

            {/* Recruiter/internal */}
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/login/internal" element={<PublicRoute><Login /></PublicRoute>} />
            <Route
              path="/login/candidate"
              element={<CandidatePublicRoute><CandidateLogin /></CandidatePublicRoute>}
            />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route
            path="/pending-approval"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <Layout><PendingApproval /></Layout>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Dashboard /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/companies"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Companies /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Users /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Jobs /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidates"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Candidates /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Applications /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/interviews"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Interviews /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/feedback"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Feedback /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Reports /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Settings /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings/profile"
            element={
              <ProtectedRoute>
                <PendingCompanyRoute>
                  <RoleProtectedRoute>
                    <Layout><Profile /></Layout>
                  </RoleProtectedRoute>
                </PendingCompanyRoute>
              </ProtectedRoute>
            }
          />
            <Route path="/" element={<RootRoute />} />
            <Route path="*" element={<RootRoute />} />
          </Routes>
        </CandidateAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
