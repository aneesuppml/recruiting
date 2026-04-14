import { useState } from "react";
import { Linkedin, Github, Globe, ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";

/**
 * Step3Links
 *
 * Collects: linkedin_url, github_url, portfolio_url.
 *
 * Props:
 *   initialData  – { linkedin_url, github_url, portfolio_url }
 *   onNext       – async (data) => void
 *   onBack       – () => void
 *   loading      – bool
 *   error        – string | null
 */
export function Step3Links({ initialData, onNext, onBack, loading, error }) {
  const [linkedinUrl, setLinkedinUrl] = useState(initialData?.linkedin_url || "");
  const [githubUrl, setGithubUrl] = useState(initialData?.github_url || "");
  const [portfolioUrl, setPortfolioUrl] = useState(initialData?.portfolio_url || "");
  const [urlErrors, setUrlErrors] = useState({});

  const validateUrl = (val) => {
    if (!val) return true;
    try {
      new URL(val);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (linkedinUrl && !validateUrl(linkedinUrl)) errs.linkedin = "Enter a valid URL";
    if (githubUrl && !validateUrl(githubUrl)) errs.github = "Enter a valid URL";
    if (portfolioUrl && !validateUrl(portfolioUrl)) errs.portfolio = "Enter a valid URL";

    if (Object.keys(errs).length) {
      setUrlErrors(errs);
      return;
    }
    setUrlErrors({});

    await onNext({
      linkedin_url: linkedinUrl.trim() || undefined,
      github_url: githubUrl.trim() || undefined,
      portfolio_url: portfolioUrl.trim() || undefined,
    });
  };

  // Profile strength suggestions
  const missing = [];
  if (!linkedinUrl) missing.push("LinkedIn");
  if (!githubUrl) missing.push("GitHub");
  if (!portfolioUrl) missing.push("Portfolio");

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Professional links</h2>
        <p className="mt-1 text-sm text-gray-500">
          Adding links helps recruiters verify your experience and boosts your profile strength.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      )}

      {/* Smart suggestion */}
      {missing.length > 0 && missing.length < 3 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Add your{" "}
            <strong>{missing.join(" and ")}</strong>{" "}
            {missing.length === 1 ? "profile" : "profiles"} to improve your profile strength.
          </span>
        </div>
      )}

      <div className="space-y-4">
        {/* LinkedIn */}
        <div>
          <label htmlFor="ob-linkedin" className="block text-sm font-medium text-gray-700">
            LinkedIn
            <span className="ml-1 text-xs text-gray-400">(optional)</span>
          </label>
          <div className="relative mt-1">
            <Linkedin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/your-profile"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {urlErrors.linkedin && (
            <p className="mt-1 text-xs text-red-600">{urlErrors.linkedin}</p>
          )}
        </div>

        {/* GitHub */}
        <div>
          <label htmlFor="ob-github" className="block text-sm font-medium text-gray-700">
            GitHub
            <span className="ml-1 text-xs text-gray-400">(optional)</span>
          </label>
          <div className="relative mt-1">
            <Github className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/your-handle"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {urlErrors.github && (
            <p className="mt-1 text-xs text-red-600">{urlErrors.github}</p>
          )}
        </div>

        {/* Portfolio */}
        <div>
          <label htmlFor="ob-portfolio" className="block text-sm font-medium text-gray-700">
            Portfolio / website
            <span className="ml-1 text-xs text-gray-400">(optional)</span>
          </label>
          <div className="relative mt-1">
            <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-portfolio"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://yourportfolio.com"
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {urlErrors.portfolio && (
            <p className="mt-1 text-xs text-red-600">{urlErrors.portfolio}</p>
          )}
        </div>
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
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving…" : "Continue"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}