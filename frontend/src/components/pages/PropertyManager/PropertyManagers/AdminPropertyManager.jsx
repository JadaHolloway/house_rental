import { useState, useEffect } from "react";
import api from "../../../../api";
import PropertyManagersList from "./PropertyManagersList";
import "../AdminHome.css";

const initialForm = {
  name: "",
  phone_number: "",
  email: "",
  password: "",
  username: "",
  status_id: 1,
};

export default function AdminPropertyManagers() {
  const [pmData, setPmData] = useState([]);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    const fetchPropertyManagers = async () => {
      try {
        const response = await api.get("/pm/pms");
        setPmData(response.data || []);
      } catch (err) {
        console.error("Error fetching property managers: ", err);
      }
    };

    fetchPropertyManagers();
  }, []);

  const handleDelete = async (e, user_id) => {
    e.preventDefault();
    try {
      await api.delete(`/pm/users/${user_id}`); 
      setPmData((prev) => prev.filter((pm) => pm.user_id !== user_id));
    } catch (err) {
      console.error("Error deleting property manager user: ", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


    const handleSubmit = async (e) => {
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

        await api.post("/pm/pms", { userData });

        const response = await api.get("/pm/pms");
        setPmData(response.data || []);

        setForm(initialForm);
    } catch (err) {
        console.error("Error adding property manager: ", err);
    }
    };


  return (
    <div className="admin-page">
      <h1 className="admin-title">Property Managers</h1>

      <section className="admin-section">
        <h2 className="admin-section-title">Managers</h2>
        <PropertyManagersList managers={pmData} onDelete={handleDelete} />
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Add New Property Manager</h2>
        <form className="admin-add-form" onSubmit={handleSubmit}>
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

          <button type="submit" className="btn btn-primary">
            Add Property Manager
          </button>
        </form>
      </section>
    </div>
  );
}
