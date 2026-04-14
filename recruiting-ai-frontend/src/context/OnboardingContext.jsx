import { createContext, useContext, useState, useCallback } from "react";
import candidateApi from "../services/candidateApi";

const OnboardingContext = createContext(null);

const TOTAL_STEPS = 4;

const INITIAL_DATA = {
  // Step 1
  name: "",
  phone: "",
  location: "",
  // Step 2
  resume_url: "",
  resume_text: "",
  summary: "",
  skills: [],
  // Step 3
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",
  // Step 4
  preferences: {
    preferred_role: "",
    preferred_location: "",
    salary_min: "",
    salary_max: "",
    preferred_skills: [],
  },
};

export function OnboardingProvider({ children }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resumeParsing, setResumeParsing] = useState(false);
  const [parsedSkills, setParsedSkills] = useState([]);

  // Completion percentage = (currentStep - 1) / TOTAL_STEPS * 100
  const completionPercentage = Math.round(((currentStep - 1) / TOTAL_STEPS) * 100);

  // ── Hydrate from API ──────────────────────────────────────────────
  const loadOnboarding = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const candidateId = JSON.parse(localStorage.getItem("candidate") || "null")?.id;
      if (!candidateId) { setLoading(false); return null; }
      const { data: res } = await candidateApi.get(`/candidate/${candidateId}/onboarding`);
      setCurrentStep(res.current_step || 1);
      setData({
        name: res.name || "",
        phone: res.phone || "",
        location: res.location || "",
        resume_url: res.resume_url || "",
        resume_text: res.resume_text || "",
        summary: res.summary || "",
        skills: res.skills || [],
        linkedin_url: res.linkedin_url || "",
        github_url: res.github_url || "",
        portfolio_url: res.portfolio_url || "",
        preferences: res.preferences || INITIAL_DATA.preferences,
      });
      if (res.resume_data?.extracted_skills?.length) {
        setParsedSkills(res.resume_data.extracted_skills);
      }
      return res;
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load onboarding data.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Save a step ────────────────────────────────────────────────────
  const saveStep = useCallback(
    async (step, stepData) => {
      setLoading(true);
      setError(null);

      // For step 2: show a "parsing" state while the backend runs AI extraction.
      if (step === 2) setResumeParsing(true);

      try {
        const candidateId = JSON.parse(localStorage.getItem("candidate") || "null")?.id;
        if (!candidateId) throw new Error("Not authenticated");

        const payload =
          step === 4
            ? { candidate: { preferences: stepData } }
            : { candidate: stepData };

        const { data: res } = await candidateApi.post(`/candidate/${candidateId}/onboarding/step`, {
          step,
          ...payload,
        });

        // Merge returned data back into local state.
        setData((prev) => ({
          ...prev,
          name: res.name ?? prev.name,
          phone: res.phone ?? prev.phone,
          location: res.location ?? prev.location,
          resume_url: res.resume_url ?? prev.resume_url,
          resume_text: res.resume_text ?? prev.resume_text,
          summary: res.summary ?? prev.summary,
          skills: res.skills?.length ? res.skills : prev.skills,
          linkedin_url: res.linkedin_url ?? prev.linkedin_url,
          github_url: res.github_url ?? prev.github_url,
          portfolio_url: res.portfolio_url ?? prev.portfolio_url,
          preferences: res.preferences ?? prev.preferences,
        }));

        if (res.resume_data?.extracted_skills?.length) {
          setParsedSkills(res.resume_data.extracted_skills);
        }

        const nextStep = Math.min(step + 1, TOTAL_STEPS + 1);
        setCurrentStep(res.current_step || nextStep);

        return { ok: true, data: res };
      } catch (err) {
        const msg =
          err.response?.data?.errors?.join(" ") ||
          err.response?.data?.error ||
          "Failed to save step.";
        setError(msg);
        return { ok: false, error: msg };
      } finally {
        setLoading(false);
        if (step === 2) setResumeParsing(false);
      }
    },
    []
  );

  // ── Skip onboarding ────────────────────────────────────────────────
  const skipOnboarding = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const candidateId = JSON.parse(localStorage.getItem("candidate") || "null")?.id;
      if (!candidateId) return false;
      await candidateApi.post(`/candidate/${candidateId}/onboarding/skip`);
      return true;
    } catch (err) {
      setError(err.response?.data?.error || "Failed to skip onboarding.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Local step data update (before submission) ────────────────────
  const updateStepData = useCallback((fields) => {
    setData((prev) => ({ ...prev, ...fields }));
  }, []);

  const value = {
    currentStep,
    setCurrentStep,
    data,
    updateStepData,
    loading,
    error,
    setError,
    resumeParsing,
    parsedSkills,
    completionPercentage,
    totalSteps: TOTAL_STEPS,
    loadOnboarding,
    saveStep,
    skipOnboarding,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboardingContext() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboardingContext must be used within OnboardingProvider");
  return ctx;
}