import { useState, useCallback } from "react";
import { candidateApiMethods } from "../services/candidateApi";

export function useCandidateProfile(candidateId) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!candidateId) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await candidateApiMethods.getProfile(candidateId);
      setProfile(data.candidate);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  const updateProfile = async (updates) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await candidateApiMethods.updateProfile(candidateId, { candidate: updates });
      setProfile(data.candidate);
      return data.candidate;
    } catch (err) {
      setError(err.response?.data?.errors?.join(", ") || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadResume = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("resume_file", file);
      const { data } = await candidateApiMethods.uploadResume(candidateId, formData);
      await fetchProfile(); // refresh profile to get new skills
      return data;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadProfilePicture = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("profile_picture", file);
      const { data } = await candidateApiMethods.uploadProfilePicture(candidateId, formData);
      await fetchProfile(); // refresh profile to get new photo
      return data;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    uploadResume,
    uploadProfilePicture,
  };
}
