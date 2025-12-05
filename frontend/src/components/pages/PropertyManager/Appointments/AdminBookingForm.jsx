import React, { useState } from "react";
import api from "../../../../api";
import './Styles/AdminBookingForm.css'
const defaultFormState = {
  resident_username: "",
  unit_id: "",
  appointment_date: "",
  appointment_time: "",
  appointment_type: "",
  appointment_notes: "",
};

export default function AdminBookingForm({
  onBooked,
  defaultResidentUsername,
  defaultUnitId,
}) {
  const [form, setForm] = useState({
    ...defaultFormState,
    resident_username: defaultResidentUsername || "",
    unit_id: defaultUnitId || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.resident_username.trim()) {
      setError("Resident username is required.");
      return;
    }

    if (
      !form.appointment_date ||
      !form.appointment_time ||
      !form.appointment_type
    ) {
      setError("Date, time, and type are required.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/bookings", {
        resident_username: form.resident_username.trim(),
        unit_id: form.unit_id ? Number(form.unit_id) : null,
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        appointment_type: form.appointment_type,
        appointment_notes: form.appointment_notes || null,
      });

      setForm({
        ...defaultFormState,
        resident_username: defaultResidentUsername || "",
        unit_id: defaultUnitId || "",
      });

      setSuccess("Appointment booked successfully.");

      if (onBooked) {
        onBooked();
      }
    } catch (err) {
      console.error("Error booking appointment as admin:", err);
      setError(
        err.response?.data?.message ||
          "Unable to book appointment. Please check the username and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-booking-form" onSubmit={handleSubmit}>
      <h3 className="admin-booking-form__title">
        Book appointment for a resident
      </h3>

      {error && (
        <div className="admin-booking-form__alert admin-booking-form__alert--error">
          {error}
        </div>
      )}
      {success && (
        <div className="admin-booking-form__alert admin-booking-form__alert--success">
          {success}
        </div>
      )}

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Resident Username</span>
        <input
          type="text"
          name="resident_username"
          value={form.resident_username}
          onChange={handleChange}
          placeholder="e.g. resident123"
          required
        />
      </label>

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Unit ID (optional)</span>
        <input
          type="number"
          name="unit_id"
          value={form.unit_id}
          onChange={handleChange}
          placeholder="e.g. 3"
        />
      </label>

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Date</span>
        <input
          type="date"
          name="appointment_date"
          value={form.appointment_date}
          onChange={handleChange}
          required
        />
      </label>

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Time</span>
        <input
          type="time"
          name="appointment_time"
          value={form.appointment_time}
          onChange={handleChange}
          required
        />
      </label>

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Type</span>
        <select
          name="appointment_type"
          value={form.appointment_type}
          onChange={handleChange}
          required
        >
          <option value="">Select type</option>
          <option value="tour">Tour</option>
          <option value="maintenance">Maintenance</option>
          <option value="inspection">Inspection</option>
          <option value="meeting">Meeting</option>
          <option value="other">Other</option>
        </select>
      </label>

      <label className="admin-booking-form__field">
        <span className="admin-booking-form__label">Notes (optional)</span>
        <textarea
          name="appointment_notes"
          value={form.appointment_notes}
          onChange={handleChange}
          rows={3}
        />
      </label>

      <button
        type="submit"
        className="admin-booking-form__submit"
        disabled={submitting}
      >
        {submitting ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
}
