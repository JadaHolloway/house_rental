import React from "react";
import "./styles/appointmentCard.css";

export default function AppointmentCard({ appt }) {
  if (!appt) return null;

  const isCancelled =
    appt.is_cancelled ||
    appt.final_status === "cancelled" ||
    appt.appointment_status === 1;

  const dateLabel = appt.appointment_date
    ? new Date(appt.appointment_date).toLocaleDateString()
    : "No date";

  const timeLabel = appt.appointment_time
    ? String(appt.appointment_time).slice(0, 5) // "HH:MM"
    : "Time TBD";

  const typeLabel = appt.appointment_type || "Meeting";

  return (
    <div
      className={
        "appointment-card" +
        (isCancelled ? " appointment-card--cancelled" : "")
      }
    >
      <div className="appointment-card__header">
        <span className="appointment-card__type">{typeLabel}</span>
        <span className="appointment-card__time">{timeLabel}</span>
      </div>

      <div className="appointment-card__meta">
        <span className="appointment-card__date">{dateLabel}</span>
        {isCancelled && (
          <span className="appointment-card__status">Cancelled</span>
        )}
      </div>

      {appt.appointment_notes && (
        <p className="appointment-card__notes">{appt.appointment_notes}</p>
      )}
    </div>
  );
}
