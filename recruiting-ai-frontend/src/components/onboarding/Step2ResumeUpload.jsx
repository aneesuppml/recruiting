import { useState, useRef } from "react";
import {
  FileText,
  Link as LinkIcon,
  Sparkles,
  X,
  ArrowLeft,
  ArrowRight,
  Plus,
  UploadCloud,
  File
} from "lucide-react";
import { candidateApiMethods } from "../../services/candidateApi";

export function Step2ResumeUpload({
  initialData,
  parsedSkills = [],
  resumeParsing,
  onNext,
  onBack,
  loading,
  error,
}) {
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUrl, setResumeUrl] = useState(initialData?.resume_url || "");
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState(
    initialData?.skills?.length
      ? initialData.skills
      : parsedSkills.length
      ? parsedSkills
      : []
  );
  
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [localParsedSkills, setLocalParsedSkills] = useState(parsedSkills);
  const [uploadError, setUploadError] = useState(null);
  
  const fileInputRef = useRef(null);

  const candidateId = localStorage.getItem("candidate") 
    ? JSON.parse(localStorage.getItem("candidate")).id 
    : null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setResumeFile(file);
    setUploadError(null);
    setUploading(true);
    setParsing(true);

    try {
      const formData = new FormData();
      formData.append("resume_file", file);
      const { data } = await candidateApiMethods.uploadResume(candidateId, formData);
      setResumeUrl(data.url);
      
      if (data.skills && data.skills.length > 0) {
        setLocalParsedSkills(data.skills);
      }
    } catch (err) {
      setUploadError("Failed to upload/parse resume.");
    } finally {
      setUploading(false);
      setParsing(false);
    }
  };

  const addSkill = (raw) => {
    const s = raw.trim();
    if (!s) return;
    setSkills((prev) => (prev.includes(s) ? prev : [...prev, s]));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      skillInput.split(",").forEach((s) => addSkill(s));
      setSkillInput("");
    }
  };

  const removeSkill = (skill) => setSkills((prev) => prev.filter((s) => s !== skill));

  const addParsedSkills = () => {
    localParsedSkills.forEach((s) => addSkill(s));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadError(null);

    const finalSkills = [
      ...skills,
      ...skillInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ].filter((v, i, a) => a.indexOf(v) === i); // dedupe

    await onNext({
      resume_url: resumeUrl.trim() || undefined,
      summary: summary.trim() || undefined,
      skills: finalSkills,
    });
  };

  const displayError = uploadError || error;
  const isParsing = parsing || resumeParsing;
  const currentParsedSkills = localParsedSkills.length > 0 ? localParsedSkills : parsedSkills;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Resume & skills</h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload your resume file or add a link. Our AI will automatically extract skills for you!
        </p>
      </div>

      {displayError && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">
          {displayError}
        </div>
      )}

      {/* Drag and Drop File Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Resume <span className="text-xs text-gray-400">(PDF, DOC, DOCX)</span>
        </label>
        
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 hover:bg-gray-100 transition"
        >
          {resumeFile ? (
            <div className="flex flex-col items-center gap-2">
              <File className="w-8 h-8 text-blue-500" />
              <p className="text-sm font-medium text-gray-700">{resumeFile.name}</p>
            </div>
          ) : (
            <>
              <UploadCloud className="w-8 h-8 text-gray-400 mb-2" />
              <p className="text-sm font-medium text-gray-600">Click or drag file to upload</p>
            </>
          )}
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          accept=".pdf,.doc,.docx" 
          className="hidden" 
          onChange={handleFileChange}
        />
      </div>

      {/* Fallback Resume URL */}
      {!resumeFile && (
        <div>
          <label htmlFor="ob-resume-url" className="block text-sm font-medium text-gray-700">
            Or provide a URL
          </label>
          <div className="relative mt-1">
            <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="ob-resume-url"
              type="url"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* AI parsing indicator */}
      {isParsing && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm text-blue-700">
          <Sparkles className="h-4 w-4 animate-pulse" />
          AI is parsing your resume…
        </div>
      )}

      {/* Parsed skills suggestion */}
      {currentParsedSkills.length > 0 && !isParsing && (
        <div className="rounded-xl border border-green-100 bg-green-50/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-green-800">
              <Sparkles className="mr-1 inline h-4 w-4" />
              AI extracted {currentParsedSkills.length} skills
            </p>
            <button
              type="button"
              onClick={addParsedSkills}
              className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700"
            >
              <Plus className="h-3 w-3" />
              Add all
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {currentParsedSkills.slice(0, 15).map((skill) => (
              <span
                key={skill}
                className="cursor-pointer rounded-full bg-green-100 px-2.5 py-0.5 text-xs text-green-800 hover:bg-green-200"
                onClick={() => addSkill(skill)}
              >
                + {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Skills input */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Skills
          <span className="ml-1 text-xs text-gray-400">(type and press Enter or comma)</span>
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="e.g. React, Ruby, PostgreSQL"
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

        {/* Skills tags */}
        {skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-0.5 text-xs font-medium text-blue-800"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      <div>
        <label htmlFor="ob-summary" className="block text-sm font-medium text-gray-700">
          Professional summary
          <span className="ml-1 text-xs text-gray-400">(optional)</span>
        </label>
        <div className="relative mt-1">
          <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <textarea
            id="ob-summary"
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief professional summary (2–3 sentences)…"
            className="block w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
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
          disabled={loading || isParsing || uploading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {loading || isParsing || uploading ? "Saving…" : "Continue"}
          {!loading && !isParsing && !uploading && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}