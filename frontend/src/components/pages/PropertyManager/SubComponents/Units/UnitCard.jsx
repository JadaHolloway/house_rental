import { useState } from "react";
import api from "../../../../../api";
import "./Units.css";

export default function UnitCard({ unit }) {
  const unitLabel = unit.unit_name || `Unit ${unit.unit_id}`;

  const hasOcc = typeof unit.current_occupancy === "number";
  const currentOcc = hasOcc ? unit.current_occupancy : null;
  const availableBeds = hasOcc
    ? Math.max(unit.beds - currentOcc, 0)
    : null;

  let statusLabel = "Unknown";
  let statusClass = "unknown";

  if (hasOcc) {
    if (availableBeds === 0) {
      statusLabel = "Full";
      statusClass = "full";
    } else {
      statusLabel = "Available";
      statusClass = "available";
    }
  }

  const availableBedsDisplay = !hasOcc ? "N/A" : availableBeds;

  // ----- resident list state -----
  const [expanded, setExpanded] = useState(false);
  const [residents, setResidents] = useState([]);
  const [resLoading, setResLoading] = useState(false);
  const [resError, setResError] = useState("");

  const handleToggleResidents = async () => {
    const nextExpanded = !expanded;
    setExpanded(nextExpanded);

    if (nextExpanded && residents.length === 0 && !resLoading) {
      try {
        setResLoading(true);
        setResError("");
        const res = await api.get(`/pm/units/${unit.unit_id}/residents`);
        setResidents(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching residents for unit", unit.unit_id, err);
        setResError("Error loading residents for this unit.");
      } finally {
        setResLoading(false);
      }
    }
  };

  return (
    <div className="unit-card" onClick={handleToggleResidents}>
      <div className="unit-card-header">
        <h3 className="unit-title">{unitLabel}</h3>

        <span className={`unit-status-badge ${statusClass}`}>
          {statusLabel}
        </span>
      </div>

      <div className="unit-card-body">
        <div className="unit-info-row">
          <span className="unit-info-label">Rent:</span>
          <span>
            {unit.amount ? `$${Number(unit.amount).toFixed(2)}` : "N/A"}
          </span>
        </div>

        <div className="unit-info-row">
          <span className="unit-info-label">Size:</span>
          <span>{unit.size_sqft || "N/A"} sqft</span>
        </div>

        <div className="unit-info-row">
          <span className="unit-info-label">Beds:</span>
          <span>{unit.beds}</span>
        </div>

        <div className="unit-info-row">
          <span className="unit-info-label">Baths:</span>
          <span>{unit.baths}</span>
        </div>

        <div className="unit-info-row">
          <span className="unit-info-label">Available Beds:</span>
          <span
            className={
              !hasOcc
                ? ""
                : availableBeds === 0
                ? "text-full"
                : "text-available"
            }
          >
            {availableBedsDisplay}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="unit-card-residents">
          <div className="unit-residents-header">
            <span className="unit-residents-title">Residents</span>
          </div>

          {resLoading && (
            <p className="unit-residents-loading">Loading residents...</p>
          )}

          {resError && (
            <p className="unit-residents-error">{resError}</p>
          )}

          {!resLoading && !resError && residents.length === 0 && (
            <p className="unit-residents-empty">
              No residents currently in this unit.
            </p>
          )}

          {!resLoading && !resError && residents.length > 0 && (
            <ul className="unit-residents-list">
              {residents.map((r) => (
                <li key={r.resident_id} className="unit-resident-item">
                  <div className="unit-resident-column">
                    <span className="unit-resident-name">{r.name}</span>

                    {r.email && (
                      <span className="unit-resident-email">
                        {r.email}
                      </span>
                    )}

                    <span className="unit-resident-moveout">
                      Move-out:{" "}
                      {r.move_out_date
                        ? new Date(r.move_out_date).toLocaleDateString()
                        : "Not set"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
