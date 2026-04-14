import { useState } from "react";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Tag,
  ArrowLeft,
  CheckCircle2,
  X,
} from "lucide-react";

const ROLE_OPTIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Engineer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Product Manager",
  "Data Scientist",
  "UX Designer",
  "Mobile Developer",
  "Engineering Manager",
  "QA Engineer",
];

/**
 * Step4Preferences
 *
 * Collects: preferred_role, preferred_location, salary_min, salary_max, preferred_skills[].
 *
 * Props:
 *   initialData  – { preferences: { preferred_role, preferred_location, salary_min, salary_max, preferred_skills } }
 *   onNext       – async (preferences) => void  (this is the final step — "Finish")
 *   onBack       – () => void
 *   loading      – bool
 *   error        – string | null
 */
export function Step4Preferences({ initialData, onNext, onBack, loading, error }) {
  const prefs = initialData?.preferences || {};
  const [preferredRole, setPreferredRole] = useState(prefs.preferred_role || "");
  const [preferredLocation, setPreferredLocation] = useState(prefs.preferred_location || "");
  const [salaryMin, setSalaryMin] = useState(prefs.salary_min || "");
  const [salaryMax, setSalaryMax] = useState(prefs.salary_max || "");
  const [skillInput, setSkillInput] = useState("");
  const [preferredSkills, setPreferredSkills] = useState(
    prefs.preferred_skills || []
  );

  const addSkill = (raw) => {
    const s = raw.trim();
    if (!s || preferredSkills.includes(s)) return;
    setPreferredSkills((prev) => [...prev, s]);
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      skillInput.split(",").forEach((s) => addSkill(s));
      setSkillInput("");
    }
  };

  const removeSkill = (s) => setPreferredSkills((prev) => prev.filter((x) => x !== s));

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalSkills = [
      ...preferredSkills,
      ...skillInput.split(",").map((s) => s.trim()).filter(Boolean),
    ].filter((v, i, a) => a.indexOf(v) === i);

    await onNext({
      preferred_role: preferredRole || undefined,
      preferred_location: preferredLocation || undefined,
      salary_min: salaryMin ? Number(salaryMin) : undefined,
      salary_max: salaryMax ? Number(salaryMax) : undefined,
      preferred_skills: finalSkills,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Job preferences</h2>
        <p className="mt-1 text-sm text-gray-500">
          Help us show you the most relevant roles. All fields are optional.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Preferred role */}
        <div>
          <label htmlFor="ob-role" className="block text-sm font-medium text-gray-700">
            Preferred role
          </label>
          <div className="relative mt-1">
            <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              id="ob-role"
              value={preferredRole}
              onChange={(e) => setPreferredRole(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Any role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Preferred location */}
        <div>
          <label htmlFor="ob-pref-location" className="block text-sm font-medium text-gray-700">
            Preferred location
          </label>
          <div className="relative mt-1">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-pref-location"
              type="text"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="Remote, New York, etc."
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Salary min */}
        <div>
          <label htmlFor="ob-salary-min" className="block text-sm font-medium text-gray-700">
            Salary min (USD / yr)
          </label>
          <div className="relative mt-1">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-salary-min"
              type="number"
              min={0}
              step={1000}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="60000"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Salary max */}
        <div>
          <label htmlFor="ob-salary-max" className="block text-sm font-medium text-gray-700">
            Salary max (USD / yr)
          </label>
          <div className="relative mt-1">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-salary-max"
              type="number"
              min={0}
              step={1000}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="120000"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Preferred skills */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          <Tag className="mr-1 inline h-4 w-4 text-gray-400" />
          Preferred skills / technologies
          <span className="ml-1 text-xs text-gray-400">(optional)</span>
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="e.g. React, Python, AWS"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={() => {
              skillInput.split(",").forEach((s) => addSkill(s));
              setSkillInput("");
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Add
          </button>
        </div>
        {preferredSkills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {preferredSkills.map((s) => (
              <span
                key={s}
                className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-0.5 text-xs font-medium text-blue-800"
              >
                {s}
                <button type="button" onClick={() => removeSkill(s)} className="text-blue-500 hover:text-blue-700">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Finishing…" : "Finish setup"}
          {!loading && <CheckCircle2 className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}