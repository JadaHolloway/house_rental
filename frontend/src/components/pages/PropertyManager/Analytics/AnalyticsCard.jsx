import React from "react";
import "./AdminAnalytics.css";

export default function AnalyticsCard({ title, value, subtitle, loading }) {
  return (
    <div className="analytics-card">
      <div className="analytics-card-title">{title}</div>
      <div className="analytics-card-value">
        {loading ? "…" : value ?? "—"}
      </div>
      {subtitle && (
        <div className="analytics-card-subtitle">{subtitle}</div>
      )}
    </div>
  );
}
