import { useState, useEffect } from "react";
import api from "../../../../api";
import WorkersList from "./WorkersList";
import "../AdminHome.css";

const initialForm = {
  name: "",
  phone_number: "",
  email: "",
  password: "",
  username: "",
  status_id: 1,

  title: "",
  employment_type: "full_time", 
  on_call: false,
  hourly_rate: "",
  start_date: "",
  end_date: "",
};

export default function AdminWorkers() {
  const [workerData, setWorkerData] = useState([]);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const response = await api.get("/pm/workers");
        setWorkerData(response.data || []);
      } catch (err) {
        console.error("Error adding maintenance worker: ", err);
        if (err.response) {
          console.error("Server says:", err.response.data);
        }
      }
    };

    fetchWorkers();
  }, []);

  const handleDelete = async (e, user_id) => {
    e.preventDefault();
    try {
      await api.delete(`/pm/users/${user_id}`);
      setWorkerData((prev) => prev.filter((w) => w.user_id !== user_id));
    } catch (err) {
      console.error("Error deleting worker user: ", err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmitNewWorker = async (e) => {
    e.preventDefault();

    try {
      const userData = {
        name: form.name,
        phone_number: form.phone_number,
        email: form.email,
        password: form.password,       
        username: form.username,
        status_id: form.status_id,
      };

      console.log(userData)
      const workerDataPayload = {
        title: form.title,
        employment_type: form.employment_type,
        on_call: form.on_call ? 1 : 0,
        hourly_rate: form.hourly_rate || null,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        status_id: form.status_id,
      };

      await api.post("/pm/workers", {
        userData,
        workerData: workerDataPayload,
      });

      const response = await api.get("/pm/workers");
      setWorkerData(response.data || []);

      setForm(initialForm);
    } catch (err) {
      console.error("Error adding maintenance worker: ", err);
    }
  };

  return (
    <div className="admin-page">
      <h1 className="admin-title">Maintenance Workers</h1>

      <section className="admin-section">
        <h2 className="admin-section-title">Workers</h2>
        <WorkersList workers={workerData} onDelete={handleDelete} />
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Add New Maintenance Worker</h2>
        <form className="admin-add-form" onSubmit={handleSubmitNewWorker}>
          <input
            type="text"
            name="name"
            placeholder="Name"
            className="admin-input"
            value={form.name}
            onChange={handleChange}
          />
          <input
            type="text"
            name="phone_number"
            placeholder="Phone"
            className="admin-input"
            value={form.phone_number}
            onChange={handleChange}
          />
          <input
            type="text"
            name="email"
            placeholder="Email"
            className="admin-input"
            value={form.email}
            onChange={handleChange}
          />
          <input
            type="text"
            name="password"
            placeholder="Password"
            className="admin-input"
            value={form.password}
            onChange={handleChange}
          />
          <input
            type="text"
            name="username"
            placeholder="Username"
            className="admin-input"
            value={form.username}
            onChange={handleChange}
          />

          <input
            type="text"
            name="title"
            placeholder="Job Title (e.g. HVAC Tech)"
            className="admin-input"
            value={form.title}
            onChange={handleChange}
          />

          <select
            name="employment_type"
            className="admin-input"
            value={form.employment_type}
            onChange={handleChange}
          >
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="contract">Contract</option>
          </select>


          <input
            type="number"
            step="0.01"
            name="hourly_rate"
            placeholder="Hourly Rate"
            className="admin-input"
            value={form.hourly_rate}
            onChange={handleChange}
          />

          <label className="admin-date-label">
            Start Date
            <input
              type="date"
              name="start_date"
              className="admin-input"
              value={form.start_date}
              onChange={handleChange}
            />
          </label>

          <label className="admin-date-label">
            End Date (optional)
            <input
              type="date"
              name="end_date"
              className="admin-input"
              value={form.end_date}
              onChange={handleChange}
            />
          </label>

          <button type="submit" className="btn btn-primary">
            Add Worker
          </button>
        </form>
      </section>
    </div>
  );
}
