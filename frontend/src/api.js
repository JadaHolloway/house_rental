import axios from "axios";

// Your backend URL from .env, e.g. http://localhost:3000
const RAW = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000";

// Strip any trailing slashes
const BASE = RAW.replace(/\/+$/, "");

// Add /api prefix safely (prevents double slashes)
const API_BASE = `${BASE}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export default api;
