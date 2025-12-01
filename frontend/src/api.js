// frontend/src/api.js (or wherever your api.js lives)
import axios from "axios";

const RAW = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000";

// Strip trailing slashes
const BASE = RAW.replace(/\/+$/, "");

// Add /api prefix
const API_BASE = `${BASE}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// 🔐 Attach JWT to every request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // Add Authorization header
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
