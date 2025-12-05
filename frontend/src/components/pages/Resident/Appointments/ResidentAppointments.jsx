import React, { useEffect, useState } from "react";
import api from "../../../../api";
import BookingCalendar from "../../../general/Bookings/BookingCalendar";
import AppointmentBookingForm from "../../../general/Bookings/AppointmentBookingForm";

export default function ResidentAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [unitId, setUnitId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const residentId = localStorage.getItem("residentId");

  const loadData = async () => {
    if (!residentId) {
      setError("No resident id found. Please log in again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const bookingsRes = await api.get("/bookings");

      const residentInfoRes = await api.get(`/res/home/${residentId}`);

      setAppointments(bookingsRes.data || []);

      const infoRow = Array.isArray(residentInfoRes.data)
        ? residentInfoRes.data[0]
        : residentInfoRes.data;

      if (infoRow && infoRow.unit_id) {
        setUnitId(infoRow.unit_id);
      }
    } catch (err) {
      console.error("Error loading resident appointments:", err);
      setError("Error loading appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBooked = () => {
    loadData();
  };

  return (
    <div className="resident-appointments-page">
      <header className="resident-appointments-header">
        <div>
          <h1 className="resident-appointments-title">My Appointments</h1>
          <p className="resident-appointments-subtitle">
            View your upcoming meetings and schedule new ones.
          </p>
        </div>
      </header>

      {error && (
        <div className="resident-appointments-alert resident-appointments-alert--error">
          {error}
        </div>
      )}

      <div className="resident-appointments-layout">
        <section className="resident-appointments-calendar-section">
          <BookingCalendar appointments={appointments} loading={loading} />
        </section>

        <section className="resident-appointments-form-section">
          {unitId ? (
            <AppointmentBookingForm unitId={unitId} onBooked={handleBooked} />
          ) : (
            <div className="resident-appointments-info">
              Loading your unit information…
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
