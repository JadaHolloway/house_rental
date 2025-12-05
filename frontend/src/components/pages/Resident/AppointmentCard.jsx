export default function AppointmentCard({ appt }) {
  const timeRange = (() => {
    const start = appt.appointment_time
      ? appt.appointment_time.slice(0, 5) // "HH:MM"
      : "";
    const end = appt.appointment_end_time
      ? appt.appointment_end_time.slice(0, 5)
      : "";
    if (start && end) return `${start}–${end}`;
    if (start) return start;
    return "";
  })();

  return (
    <div
      style={{
        backgroundColor: "#eff6ff",
        borderRadius: "0.4rem",
        padding: "0.25rem 0.4rem",
        marginTop: "0.25rem",
        fontSize: "0.7rem",
        lineHeight: 1.4,
      }}
    >
      <div style={{ fontWeight: 600, color: "#1e3a8a" }}>
        {appt.appointment_type || "Appointment"}
      </div>
      {timeRange && (
        <div style={{ color: "#374151" }}>
          {timeRange}
        </div>
      )}
      {appt.appointment_notes && (
        <div
          style={{
            color: "#6b7280",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          title={appt.appointment_notes}
        >
          {appt.appointment_notes}
        </div>
      )}
    </div>
  );
}
