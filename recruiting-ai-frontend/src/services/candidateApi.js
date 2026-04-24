import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const candidateApi = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

candidateApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("candidateToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

candidateApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("candidateToken");
      localStorage.removeItem("candidate");
      window.dispatchEvent(new Event("candidate-auth-change"));
    }
    return Promise.reject(error);
  }
);

export const candidateApiMethods = {
  login: (data) => candidateApi.post("/candidate/login", data),
  signup: (data) => candidateApi.post("/candidate/signup", data),
  getOnboarding: (id) => candidateApi.get(`/candidate/${id}/onboarding`),
  updateOnboarding: (id, data) => candidateApi.patch(`/candidate/${id}/onboarding`, data),
  saveStep: (id, data) => candidateApi.post(`/candidate/${id}/onboarding/step`, data),
  skipStep: (id, data) => candidateApi.post(`/candidate/${id}/onboarding/skip`, data),
  getProfile: (id) => candidateApi.get(`/candidate/${id}/profile`),
  updateProfile: (id, data) => candidateApi.patch(`/candidate/${id}/profile`, data),
  uploadResume: (id, formData) => candidateApi.post(`/candidate/${id}/upload_resume`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  uploadProfilePicture: (id, formData) => candidateApi.post(`/candidate/${id}/upload_profile_picture`, formData, { headers: { "Content-Type": "multipart/form-data" } })
};

export default candidateApi;
