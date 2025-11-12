// src/components/GenericCard.jsx
import React from "react";

export default function GenericCard({ data, buttonPurpose, clickFunction, seekId }) {
  if (!data) return null;

  const handleClick = () => {
    if (clickFunction && data[seekId]) {
      clickFunction(data[seekId]); 
    }
  };

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "10px",
        padding: "1rem",
        margin: "0.75rem",
        width: "300px",
        backgroundColor: "#fff",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        transition: "transform 0.2s ease",
      }}
      className="generic-card"
    >
      {/* Title (if present) */}
      <h3 style={{ marginBottom: "0.75rem", color: "#333" }}>
        {data.category || data.title || "Item"}
      </h3>

      {/* Render all key-value pairs dynamically */}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {Object.entries(data).map(([key, value]) => {
          if (value === null || value === undefined || value === "")
            return null;

          return (
            <li key={key} style={{ marginBottom: "0.25rem" }}>
              <strong style={{ textTransform: "capitalize" }}>
                {key.replace(/_/g, " ")}:
              </strong>{" "}
              <span>{String(value)}</span>
            </li>
          );
        })}
      </ul>

      {buttonPurpose && (
        <button
          onClick={handleClick}
          style={{
            marginTop: "0.5rem",
            padding: "0.5rem 1rem",
            border: "none",
            backgroundColor: "#007bff",
            color: "#fff",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {buttonPurpose}
        </button>
      )}
    </div>
  );
}
