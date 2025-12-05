import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../api.js";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", { username, password });

      console.log("Login response:", res.data);

      const { token, userId, roleId, residentId } = res.data;

      const numericRoleId = Number(roleId);

      let role = "";
      let targetPath = "/resident";

      switch (numericRoleId) {
        case 1:
          role = "Property Manager";
          targetPath = "/manager";
          break;
        case 2:
          role = "Maintenance Worker";
          targetPath = "/maintenance";
          break;
        case 3:
        default:
          role = "Resident";
          targetPath = "/resident";
          break;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);               
      localStorage.setItem("userId", String(userId));

      if (residentId) {
        localStorage.setItem("residentId", String(residentId));
      } else {
        localStorage.removeItem("residentId");
      }

      setLoading(false); 

      navigate(targetPath);
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Login failed");
      setLoading(false); 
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
        Dont have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
};

export default LoginPage;
