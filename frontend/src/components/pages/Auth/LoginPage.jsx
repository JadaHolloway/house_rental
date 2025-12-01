import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; // FIX: Use named import for v4+
import api from "../../../api.js";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // UX: Add loading state
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", { username, password });
      const token = res.data.token;
      const decoded = jwtDecode(token); // FIX: Use the named function

      // 1. Determine the role string based on ID
      let role = "";
      let targetPath = "/resident"; // Default path

      switch (decoded.roleId) {
        case 1:
          role = "Property Manager";
          targetPath = "/manager";
          break;
        case 2:
          role = "Maintenance Worker";
          targetPath = "/maintenance";
          break;
        case 3:
          role = "Resident";
          targetPath = "/resident";
          break;
        default:
          role = "Resident";
          targetPath = "/resident";
      }

      // 2. SAVE to localStorage BEFORE navigating
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      // 3. Navigate after storage is set
      navigate(targetPath);
      
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Login failed");
      setLoading(false); // Only stop loading on error (success unmounts component)
    }
  };

  return (
    <div>
      <h1>Login</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p>
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
};

export default LoginPage;