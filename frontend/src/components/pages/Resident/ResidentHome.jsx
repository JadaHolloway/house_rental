import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../api";

import "./Styles/Styles.css";

export default function ResidentHome() {
  const [residentData, setResidentData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResidentData = async () => {
      try {
        const residentId = localStorage.getItem("residentId");
        console.log("ResidentHome: residentId from localStorage =", residentId);

        if (!residentId) {
          setError("No resident id found. Please log in again.");
          
          return;
        }

        const res = await api.get(`/res/home/${residentId}`);
        console.log("ResidentHome: /res/home response =", res.data);

        if (!res.data || res.data.length === 0) {
          setError("No resident data found for this account.");
          return;
        }

        setResidentData(res.data[0]);
      } catch (err) {
        console.error("Error fetching resident data", err);

        const status = err.response?.status;
        if (status === 401 || status === 403) {
          setError("Session expired or unauthorized. Please log in again.");
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("userId");
          localStorage.removeItem("residentId");
          navigate("/login", { replace: true });
        } else {
          setError("Error fetching resident data");
        }
      }
    };

    fetchResidentData();
  }, [navigate]);

  if (error) {
    return (
      <div className="container">
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  if (!residentData) {
    return (
      <div className="container">
        <h1>Resident Portal</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Welcome {residentData.name}</h2>

      <nav>
        <ul className="row">
          <li className="nav-item">Home</li>
          <li className="nav-item">Payments</li>
          <li className="nav-item">Lease</li>
          <li className="nav-item">Maintenance</li>
        </ul>
      </nav>

      <div className="row">
        <div className="service-card">
          <h3>Make Payments</h3>
        </div>
        <div className="service-card">
          <h3>Maintenance</h3>
        </div>
        <div className="service-card">
          <h3>Contact Us</h3>
        </div>
      </div>

      <div>
        <h3>Amount Due {residentData.amount}</h3>
      </div>
    </div>
  );
}
