import { useState } from "react";
import api from "../../../api";

const styles = {
  form: {
    border: "1px solid #e5e7eb",
    borderRadius: "0.75rem",
    padding: "1rem 1.25rem",
    backgroundColor: "#ffffff",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 500,
    color: "#374151",
  },
  input: {
    border: "1px solid #d1d5db",
    borderRadius: "0.5rem",
    padding: "0.35rem 0.5rem",
    fontSize: "0.9rem",
  },
  textarea: {
    border: "1px solid #d1d5db",
    borderRadius: "0.5rem",
    padding: "0.35rem 0.5rem",
    fontSize: "0.9rem",
    minHeight: "60px",
  },
  buttonRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "0.5rem",
  },
  button: {
    border: "none",
    borderRadius: "999px",
    padding: "0.4rem 0.9rem",
    fontSize: "0.9rem",
    fontWeight: 600,
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    cursor: "pointer",
  },
  error: {
    fontSize: "0.8rem",
    color: "red",
  },
};

export default function AppointmentBookingForm({ unitId, onBooked }) {
  const residentId = localStorage.getItem("residentId");

  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentEndTime, setAppointmentEndTime] = useState("");
  const [appointmentType, setAppointmentType] = useState("maintenance");
  const [appointmentNotes, setAppointmentNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!residentId || !unitId) {
      setError("Missing resident or unit information.");
      return;
    }
    if (!appointmentDate || !appointmentTime) {
      setError("Date and start time are required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        resident_id: Number(residentId),
        unit_id: unitId,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        appointment_end_time: appointmentEndTime || null,
        appointment_type: appointmentType,
        appointment_notes: appointmentNotes,
      };

      const res = await api.post("/res/home/appointments", payload);
      console.log("Booked appointment:", res.data);

      setAppointmentDate("");
      setAppointmentTime("");
      setAppointmentEndTime("");
      setAppointmentNotes("");

      if (onBooked) onBooked();
    } catch (err) {
      console.error("Error booking appointment", err);
      setError("Error booking appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form style={styles.form} onSubmit={handleSubmit}>
      <div style={styles.row}>
        <label style={styles.label}>Appointment type</label>
        <select
            style={styles.input}
            value={appointmentType}
            onChange={(e) => setAppointmentType(e.target.value)}
        >
            <option value="maintenance">Maintenance visit</option>
            <option value="inspection">Inspection</option>
            <option value="meeting">Meeting with manager</option>
            <option value="tour">Tour</option>
            <option value="other">Other</option>
        </select>

      </div>

      <div style={{ display: "flex", gap: "0.75rem" }}>
        <div style={{ ...styles.row, flex: 1 }}>
          <label style={styles.label}>Date</label>
          <input
            type="date"
            style={styles.input}
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
          />
        </div>
        <div style={{ ...styles.row, flex: 1 }}>
          <label style={styles.label}>Start time</label>
          <input
            type="time"
            style={styles.input}
            value={appointmentTime}
            onChange={(e) => setAppointmentTime(e.target.value)}
          />
        </div>
        <div style={{ ...styles.row, flex: 1 }}>
          <label style={styles.label}>End time (optional)</label>
          <input
            type="time"
            style={styles.input}
            value={appointmentEndTime}
            onChange={(e) => setAppointmentEndTime(e.target.value)}
          />
        </div>
      </div>

      <div style={styles.row}>
        <label style={styles.label}>Notes (optional)</label>
        <textarea
          style={styles.textarea}
          value={appointmentNotes}
          onChange={(e) => setAppointmentNotes(e.target.value)}
          placeholder="Any extra details for maintenance/management…"
        />
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.buttonRow}>
        <button style={styles.button} type="submit" disabled={submitting}>
          {submitting ? "Booking…" : "Book Appointment"}
        </button>
      </div>
    </form>
  );
}
