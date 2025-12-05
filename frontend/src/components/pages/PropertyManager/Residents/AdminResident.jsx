// frontend/src/components/pages/Admin/AdminResident.jsx
import { useState, useEffect } from "react";
import api from "../../../../api";
import ResidentsList from "./ResidentsList";
import "../AdminHome.css";

export default function AdminResident() {
  const [residentData, setResidentData] = useState([]);

  const [newResName, setNewResName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newLease, setNewLease] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResidents = async () => {
      try {
        const response = await api.get("/pm/residents"); 
        setResidentData(response.data || []);
      } catch (err) {
        console.error("Error fetching residents: ", err);
      }
    };

    fetchResidents();
  }, []);


  const handleDelete = async (e, user_id) => {
    e.preventDefault();
    try {
      await api.delete(`/pm/users/${user_id}`);
      setResidentData((prev) => prev.filter((r) => r.user_id !== user_id));
    } catch (err) {
      console.error("Error deleting user: ", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!newResName || !newEmail || !newUsername || !newPassword) {
      setError("Name, email, username, and password are required.");
      return;
    }

    try {
      const userData = {
        name: newResName,
        phone_number: newPhone || null,
        email: newEmail,
        username: newUsername,
        password: newPassword,   
        status_id: 1,
      };

      const residentData = {
        lease: newLease || null,
        is_insured: 0,           
        move_in_date: null,      
        move_out_date: null,
      };

      await api.post("/pm/residents", {
        userData,
        residentData,
      });

      const response = await api.get("/pm/residents");
      setResidentData(response.data || []);

      setNewResName("");
      setNewPhone("");
      setNewEmail("");
      setNewPassword("");
      setNewUsername("");
      setNewLease("");
    } catch (err) {
      console.error("Error adding resident: ", err);
      setError(
        err.response?.data?.message || "Error adding resident. Please try again."
      );
    }
  };

  return (
    <div className="admin-page">
      <h1 className="admin-title">Residents</h1>

      <section className="admin-section">
        <h2 className="admin-section-title">Residents &amp; Bills</h2>
        <ResidentsList residents={residentData} onDelete={handleDelete} />
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Add New Resident</h2>
        <form className="admin-add-form" onSubmit={handleSubmit}>
          {error && <p className="admin-error">{error}</p>}

          <input
            type="text"
            placeholder="Name"
            className="admin-input"
            value={newResName}
            onChange={(e) => setNewResName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Phone"
            className="admin-input"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
          />
          <input
            type="email"
            placeholder="Email"
            className="admin-input"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="admin-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type="text"
            placeholder="Username"
            className="admin-input"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
          />
          <input
            type="text"
            placeholder="Lease"
            className="admin-input"
            value={newLease}
            onChange={(e) => setNewLease(e.target.value)}
          />

          <button type="submit" className="btn btn-primary">
            Add Resident
          </button>
        </form>
      </section>
    </div>
  );
}
