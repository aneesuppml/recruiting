import { useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";
import { OnboardingLayout } from "../../components/onboarding/OnboardingLayout";
import { Step1BasicInfo } from "../../components/onboarding/Step1BasicInfo";
import { Step2ResumeUpload } from "../../components/onboarding/Step2ResumeUpload";
import { Step3Links } from "../../components/onboarding/Step3Links";
import { Step4Preferences } from "../../components/onboarding/Step4Preferences";
import { OnboardingComplete } from "../../components/onboarding/OnboardingComplete";
import { useCandidateOnboarding } from "../../hooks/useCandidateOnboarding";
import { useCandidateAuthContext } from "../../context/CandidateAuthContext";

const TOTAL_STEPS = 4;

/**
 * CandidateOnboarding
 *
 * The wizard entry page at /candidate/onboarding.
 *
 * Flow:
 *   1. On mount: load saved onboarding state from API.
 *   2. If already completed: redirect to /candidate/dashboard.
 *   3. Render the correct step component based on currentStep.
 *   4. After step 4 completes: show the completion screen for 2 s, then redirect.
 */
export function CandidateOnboarding() {
  const navigate = useNavigate();

  const { candidate, login, updateCandidate } = useCandidateAuthContext();
  const { candidateId } = useParams();
  const {
    currentStep,
    setCurrentStep,
    data,
    loading,
    error,
    setError,
    resumeParsing,
    parsedSkills,
    totalSteps,
    loadOnboarding,
    saveStep,
    skipOnboarding,
  } = useCandidateOnboarding();

  const [completed, setCompleted] = useState(false);
  const [finalStats, setFinalStats] = useState({
    profileCompletion: 0,
    profileStrengthScore: 0,
  });

  // ── Hydrate on mount ──────────────────────────────────────────────
  useEffect(() => {
    loadOnboarding().then((res) => {
      if (res?.onboarding_completed) {


        navigate(`/candidate/${candidateId}/dashboard`, { replace: true });
      }
    });

  }, [candidateId, loadOnboarding, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Step submission handler ────────────────────────────────────────
  const handleStepNext = async (step, stepData) => {
    setError(null);
    const result = await saveStep(step, stepData);
    if (!result.ok) return; // error already set in context

    if (step === TOTAL_STEPS) {
      // Final step completed
      setFinalStats({
        profileCompletion: result.data?.profile_completion ?? 0,
        profileStrengthScore: result.data?.profile_strength_score ?? 0,
      });
      setCompleted(true);

      // Sync updated candidate info into auth context if updateCandidate function supports it.
      if (result.data && updateCandidate) {
        updateCandidate({ ...candidate, ...result.data, onboarding_completed: true });
      }

      // Auto-redirect after 2.5 s.

      setTimeout(() => navigate(`/candidate/${candidateId}/dashboard`, { replace: true }), 2500);
    } else {
      setCurrentStep(step + 1);
    }
  };

  // ── Skip handler ─────────────────────────────────────────────────
  const handleSkip = async () => {
    const ok = await skipOnboarding();

    if (ok) {
      // Sync onboarding_completed into auth context + localStorage so that
      // OnboardingGuard does not redirect back to /onboarding immediately.
      if (updateCandidate) {
        updateCandidate({ ...candidate, onboarding_completed: true });
      }
      navigate(`/candidate/${candidateId}/dashboard`, { replace: true });
    }
  };

  // ── Back navigation ───────────────────────────────────────────────
  const handleBack = () => setCurrentStep((s) => Math.max(1, s - 1));

  // ── Loading / init ────────────────────────────────────────────────
  if (loading && currentStep === 1 && !data.name) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // ── Completion screen ─────────────────────────────────────────────
  if (completed) {
    return (
      <OnboardingLayout
        currentStep={TOTAL_STEPS + 1}
        totalSteps={TOTAL_STEPS}

        onSkip={() => navigate(`/candidate/${candidateId}/dashboard`, { replace: true })}
      >
        <OnboardingComplete
          profileCompletion={finalStats.profileCompletion}
          profileStrengthScore={finalStats.profileStrengthScore}
          candidateName={data.name || candidate?.name || "there"}
        />
      </OnboardingLayout>
    );
  }

  // ── Wizard steps ──────────────────────────────────────────────────
  return (
    <OnboardingLayout
      currentStep={currentStep}
      totalSteps={TOTAL_STEPS}
      onSkip={handleSkip}
    >
      {currentStep === 1 && (
        <Step1BasicInfo
          initialData={data}
          onNext={(d) => handleStepNext(1, d)}
          loading={loading}
          error={error}
        />
      )}

      {currentStep === 2 && (
        <Step2ResumeUpload
          initialData={data}
          parsedSkills={parsedSkills}
          resumeParsing={resumeParsing}
          onNext={(d) => handleStepNext(2, d)}
          onBack={handleBack}
          loading={loading}
          error={error}
        />
      )}

      {currentStep === 3 && (
        <Step3Links
          initialData={data}
          onNext={(d) => handleStepNext(3, d)}
          onBack={handleBack}
          loading={loading}
          error={error}
        />
      )}

      {currentStep === 4 && (
        <Step4Preferences
          initialData={data}
          onNext={(d) => handleStepNext(4, d)}
          onBack={handleBack}
          loading={loading}
          error={error}
        />
      )}
    </OnboardingLayout>
  );
}