import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { 
  User, Mail, MapPin, Link as LinkIcon, 
  Briefcase, Code, GraduationCap, Edit, Upload
} from "lucide-react";
import { useCandidateProfile } from "../../hooks/useCandidateProfile";

export default function CandidateProfile() {
  const { candidateId } = useParams();
  const { profile, loading, error, fetchProfile, updateProfile, uploadProfilePicture, uploadResume } = useCandidateProfile(candidateId);

  const [activeTab, setActiveTab] = useState("contact");
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        phone: profile.phone || "",
        location: profile.location || "",
        summary: profile.summary || "",
        linkedin_url: profile.linkedin_url || "",
        github_url: profile.github_url || "",
        portfolio_url: profile.portfolio_url || "",
      });
    }
  }, [profile]);

  if (loading && !profile) {
    return <div className="p-8 text-center">Loading profile...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  if (!profile) return null;

  const handleSave = async () => {
    await updateProfile(formData);
    setEditMode(false);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await uploadProfilePicture(file);
    }
  };

  const tabs = [
    { id: "contact", label: "Contact", icon: <User className="w-4 h-4" /> },
    { id: "links", label: "Professional Links", icon: <LinkIcon className="w-4 h-4" /> },
    { id: "resume", label: "Resume & Summary", icon: <Briefcase className="w-4 h-4" /> },
    { id: "skills", label: "Skills", icon: <Code className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-start gap-6 relative">
        <button 
          onClick={() => setEditMode(!editMode)}
          className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition"
        >
          <Edit className="w-4 h-4" /> {editMode ? "Cancel Revision" : "Edit Profile"}
        </button>

        <div className="relative group">
          {profile.profile_picture_url ? (
            <img src={profile.profile_picture_url} alt="Profile Avatar" className="w-24 h-24 rounded-full object-cover shadow-sm" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-semibold shadow-sm">
              {profile.name?.charAt(0)}
            </div>
          )}
          
          <label className="absolute bottom-0 right-0 p-1.5 bg-blue-600 rounded-full text-white cursor-pointer hover:bg-blue-700 shadow-md">
            <Upload className="w-4 h-4" />
            <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="flex-1 pt-2">
          {editMode ? (
            <input 
              className="text-2xl font-bold text-gray-900 bg-gray-50 border border-gray-300 rounded px-2 py-1 w-1/3 mb-2 focus:outline-blue-500" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          ) : (
            <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
          )}
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-2">
            <div className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-gray-400" /> {profile.email}</div>
            
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-400" /> 
              {editMode ? (
                <input 
                  className="bg-gray-50 border border-gray-300 rounded px-2 focus:outline-blue-500" 
                  value={formData.location} 
                  placeholder="Location"
                  onChange={e => setFormData({...formData, location: e.target.value})}
                />
              ) : (
                profile.location || "Location not set"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-gray-200 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition ${
              activeTab === tab.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        
        {/* Contact Section */}
        {activeTab === "contact" && (
          <div className="space-y-4 max-w-lg">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div>
              <label className="text-sm font-medium text-gray-500">Phone</label>
              {editMode ? (
                <input className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:outline-blue-500" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              ) : (
                <p className="mt-1 text-gray-900 border border-transparent p-2">{profile.phone || "Not set"}</p>
              )}
            </div>
          </div>
        )}

        {/* Links Section */}
        {activeTab === "links" && (
          <div className="space-y-4 max-w-lg">
            <h3 className="text-lg font-semibold mb-4">Professional Links</h3>
            {['linkedin_url', 'github_url', 'portfolio_url'].map((field) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-500 capitalize">{field.split('_')[0]}</label>
                {editMode ? (
                  <input className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:outline-blue-500" value={formData[field]} onChange={e => setFormData({...formData, [field]: e.target.value})} />
                ) : (
                  profile[field] ? (
                    <a href={profile[field]} target="_blank" rel="noreferrer" className="block mt-1 text-blue-600 hover:underline p-2">{profile[field]}</a>
                  ) : (
                    <p className="mt-1 text-gray-400 p-2 border border-transparent">Not set</p>
                  )
                )}
              </div>
            ))}
          </div>
        )}

        {/* Resume & Summary Section */}
        {activeTab === "resume" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Resume</h3>
              {profile.resume_url ? (
                <a 
                  href={profile.resume_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                >
                  <FileText className="w-4 h-4" /> View Resume
                </a>
              ) : (
                <p className="text-sm text-gray-500">No resume uploaded.</p>
              )}
              {editMode && (
                <div className="mt-3">
                  <label className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800">
                    <Upload className="w-4 h-4 inline mr-1" /> Upload New Resume
                    <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={(e) => uploadResume(e.target.files[0])} />
                  </label>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Summary</h3>
              {editMode ? (
                <textarea rows={4} className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:outline-blue-500" value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} />
              ) : (
                <p className="mt-1 text-gray-700 leading-relaxed max-w-3xl whitespace-pre-line border border-transparent p-2">
                  {profile.summary || "No summary provided."}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Skills Section */}
        {activeTab === "skills" && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Top Skills</h3>
            {profile.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium border border-gray-200 shadow-sm">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No skills added yet.</p>
            )}
            {editMode && (
              <p className="mt-4 text-xs text-gray-400 italic">Skills are automatically extracted and populated from your uploaded resume. Upload a new resume to update your skills.</p>
            )}
          </div>
        )}

      </div>

      {editMode && (
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button onClick={() => setEditMode(false)} className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSave} className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700">
            Save Changes
          </button>
        </div>
      )}

    </div>
  );
}
