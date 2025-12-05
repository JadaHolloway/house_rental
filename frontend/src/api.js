import axios from "axios";

const RAW = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000";

const BASE = RAW.replace(/\/+$/, "");

const API_BASE = `${BASE}/api`;
console.log("🔍 API BASE ->", API_BASE);

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
