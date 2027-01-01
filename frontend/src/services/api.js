import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jansetu_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  signup: (data) => api.post("/auth/signup", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (data) => api.post("/auth/reset-password", data).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data)
};

export const destinationApi = {
  getStates: () => api.get("/destinations/states").then((r) => r.data),
  getAll: (state) => api.get("/destinations", { params: { state } }).then((r) => r.data),
  getById: (id) => api.get(`/destinations/${id}`).then((r) => r.data),
  getHiddenGems: (params) => api.get("/destinations/hidden-gems", { params }).then((r) => r.data)
};

export const weatherApi = {
  get: (location) => api.get("/weather", { params: { location } }).then((r) => r.data)
};

export const tripApi = {
  plan: (data) => api.post("/trips/plan", data).then((r) => r.data),
  mine: () => api.get("/trips/mine").then((r) => r.data)
};

export default api;
