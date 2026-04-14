import { Check } from "lucide-react";

const STEPS = [
  { label: "Basic Info" },
  { label: "Resume & Skills" },
  { label: "Social Links" },
  { label: "Preferences" },
];

/**
 * ProgressStepper
 *
 * Shows the 4-step wizard progress bar at the top of the onboarding layout.
 *
 * Props:
 *   currentStep  – 1-based active step index (integer)
 *   totalSteps   – total number of steps (default 4)
 */
export function ProgressStepper({ currentStep, totalSteps = 4 }) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4">
      <div className="flex items-center justify-center px-8 py-3">
        {STEPS.map((step, idx) => {
          const stepNum = idx + 1;
          const isComplete = stepNum < currentStep;
          const isActive = stepNum === currentStep;
          const isLast = idx === totalSteps - 1;

          return (
            <div
              key={step.label}
              className={`flex items-center ${!isLast ? "flex-1" : ""}`}
            >
              {/* Circle */}
              <div className="flex flex-col items-center justify-center min-w-[80px]">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all
                ${isComplete
                      ? "border-blue-600 bg-blue-600 text-white"
                      : isActive
                        ? "border-blue-600 bg-white text-blue-600 shadow-md"
                        : "border-gray-300 bg-white text-gray-400"
                    }`}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : stepNum}
                </div>
                <span
                  className={`mt-1.5 hidden text-xs font-medium sm:block ${isActive
                    ? "text-blue-600"
                    : isComplete
                      ? "text-blue-500"
                      : "text-gray-400"
                    }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line (skip after last step) */}
              {!isLast && (
                <div
                  className={`h-0.5 flex-1 transition-all ${isComplete ? "bg-blue-600" : "bg-gray-200"}`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-500"
          style={{ width: `${((currentStep - 1) / totalSteps) * 100}%` }}
        />
      </div>
    </div >
  );
}