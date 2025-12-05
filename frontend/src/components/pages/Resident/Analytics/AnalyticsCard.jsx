import React from "react";

const cardStyles = {
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: "0.75rem",
    padding: "1rem 1.25rem",
    backgroundColor: "#ffffff",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
    minWidth: 0,
  },
  title: {
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#374151",
  },
  value: {
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#111827",
  },
  subtitle: {
    fontSize: "0.8rem",
    color: "#6b7280",
  },
};

export default function AnalyticsCard({ title, value, subtitle, loading }) {
  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.title}>{title}</div>
      <div style={cardStyles.value}>
        {loading ? "…" : value ?? "—"}
      </div>
      {subtitle && <div style={cardStyles.subtitle}>{subtitle}</div>}
    </div>
  );
}
