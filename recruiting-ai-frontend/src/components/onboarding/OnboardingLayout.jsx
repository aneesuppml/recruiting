import { Link } from "react-router-dom";
import { ProgressStepper } from "./ProgressStepper";
import { Sparkles } from "lucide-react";

/**
 * OnboardingLayout
 *
 * Wraps each onboarding step page with:
 *  - A branded header (logo + "Skip for now" link)
 *  - The ProgressStepper
 *  - A centred card container for step content
 *
 * Props:
 *   currentStep      – active step (1-based)
 *   totalSteps       – total wizard steps
 *   onSkip           – callback when "Skip for now" is clicked
 *   children         – the step form content
 */
export function OnboardingLayout({ currentStep, totalSteps, onSkip, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 via-white to-white">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link
            to="/candidate/jobs"
            className="flex items-center gap-2 text-base font-semibold text-gray-900 hover:text-blue-600"
          >
            <Sparkles className="h-5 w-5 text-blue-600" />
            Recruiting AI
          </Link>

          <button
            type="button"
            onClick={onSkip}
            className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2"
          >
            Skip for now
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {/* Header copy */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Set up your candidate profile</h1>
          <p className="mt-1 text-sm text-gray-500">
            Complete your profile to unlock personalised job matches and a stronger application.
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-8">
          <ProgressStepper currentStep={currentStep} totalSteps={totalSteps} />
        </div>

        {/* Step card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}