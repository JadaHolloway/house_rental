import React, { useEffect, useState } from "react";
import api from "../../../../api";
import BookingCalendar from "../../../general/Bookings/BookingCalendar";
import AdminBookingForm from "./AdminBookingForm";
import "./Styles/AdminAppointments.css";

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/bookings/admin/all");
      setAppointments(res.data || []);
    } catch (err) {
      console.error("Error loading all appointments for PM:", err);

      if (err.response?.status === 403) {
        setError("You do not have permission to view all appointments.");
      } else {
        setError("Error loading appointments.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleBooked = () => {
    loadAppointments();
  };

  return (
    <div className="admin-appointments-page">
      <header className="admin-appointments-header">
        <div>
          <h1 className="admin-appointments-title">All Appointments</h1>
          <p className="admin-appointments-subtitle">
            View every appointment scheduled by residents and create new ones on their behalf.
          </p>
        </div>
      </header>

      {error && (
        <div className="admin-appointments-alert admin-appointments-alert--error">
          {error}
        </div>
      )}

      <div className="admin-appointments-layout">
        <section className="admin-appointments-calendar-section">
          <BookingCalendar appointments={appointments} loading={loading} />
        </section>

        <section className="admin-appointments-form-section">
          <AdminBookingForm onBooked={handleBooked} />
        </section>
      </div>
    </div>
  );
}
