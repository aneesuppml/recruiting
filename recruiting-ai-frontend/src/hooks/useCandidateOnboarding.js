import { useCallback } from "react";
import { useOnboardingContext } from "../context/OnboardingContext";

/**
 * useCandidateOnboarding
 *
 * Thin wrapper around OnboardingContext that exposes
 * all state and actions needed by the wizard pages.
 */
export function useCandidateOnboarding() {
  const ctx = useOnboardingContext();

  // Convenience: go to a specific step (local navigation only).
  const goToStep = useCallback(
    (step) => {
      const clamped = Math.max(1, Math.min(step, ctx.totalSteps));
      ctx.setCurrentStep(clamped);
    },
    [ctx]
  );

  // Navigate back one step (local only, no API call).
  const prevStep = useCallback(() => {
    ctx.setCurrentStep((s) => Math.max(1, s - 1));
  }, [ctx]);

  return {
    ...ctx,
    goToStep,
    prevStep,
  };
}