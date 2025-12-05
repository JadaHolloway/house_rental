import React, { useState } from "react";
import api from "../../../api";
import "./styles/appointmentBookingForm.css";

const defaultFormState = {
  appointment_date: "",
  appointment_time: "",
  appointment_type: "",
  appointment_notes: "",
};

export default function AppointmentBookingForm({ unitId, onBooked }) {
  const [form, setForm] = useState(defaultFormState);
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
        unit_id: unitId ?? null,
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        appointment_type: form.appointment_type,
        appointment_notes: form.appointment_notes || null,
      });

      setForm(defaultFormState);
      setSuccess("Appointment booked successfully.");

      if (onBooked) {
        onBooked();
      }
    } catch (err) {
      console.error("Error booking appointment:", err);
      setError(
        err.response?.data?.message ||
          "Unable to book appointment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="appointment-booking-form" onSubmit={handleSubmit}>
      <h3 className="appointment-booking-form__title">
        Book a new appointment
      </h3>

      {error && (
        <div className="appointment-booking-form__alert appointment-booking-form__alert--error">
          {error}
        </div>
      )}
      {success && (
        <div className="appointment-booking-form__alert appointment-booking-form__alert--success">
          {success}
        </div>
      )}

      <label className="appointment-booking-form__field">
        <span className="appointment-booking-form__label">Date</span>
        <input
          type="date"
          name="appointment_date"
          value={form.appointment_date}
          onChange={handleChange}
          required
        />
      </label>

      <label className="appointment-booking-form__field">
        <span className="appointment-booking-form__label">Time</span>
        <input
          type="time"
          name="appointment_time"
          value={form.appointment_time}
          onChange={handleChange}
          required
        />
      </label>

      <label className="appointment-booking-form__field">
        <span className="appointment-booking-form__label">Type</span>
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

      <label className="appointment-booking-form__field">
        <span className="appointment-booking-form__label">
          Notes (optional)
        </span>
        <textarea
          name="appointment_notes"
          value={form.appointment_notes}
          onChange={handleChange}
          rows={3}
        />
      </label>

      <button
        type="submit"
        className="appointment-booking-form__submit"
        disabled={submitting}
      >
        {submitting ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
}
