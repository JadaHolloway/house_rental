import React, { useState, useEffect } from "react";
import api from "../../../api";

import Priority from "./subComponents/MaintenanceFieldsets/Priority";
import Category from "./subComponents/MaintenanceFieldsets/Category";
import Location from "./subComponents/MaintenanceFieldsets/Location";
import Description from "./subComponents/MaintenanceFieldsets/Description";
import AccessInstructions from "./subComponents/MaintenanceFieldsets/AccessInstructions";
import EntrancePermission from "./subComponents/MaintenanceFieldsets/EntrancePermission";
import Attachment from "./subComponents/MaintenanceFieldsets/Attachment";

export default React.memo(function MaintenancePage() {
  const [residentData, setResidentData] = useState(null);
  const [maintenanceRequestNotes, setMaintenanceRequestNotes] = useState("");
  const [maintenanceRequestUrgency, setMaintenanceRequestUrgency] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResidentData = async () => {
      try {
        const residentId = localStorage.getItem("residentId");
        console.log("MaintenancePage: residentId from localStorage =", residentId);

        if (!residentId) {
          setError("No resident id found. Please log in again.");
          setLoading(false);
          return;
        }

        const res = await api.get(`/res/home/${residentId}`);
        console.log("MaintenancePage: /res/home response =", res.data);

        if (!res.data || res.data.length === 0) {
          setError("No resident data found for this account.");
        } else {
          setResidentData(res.data[0]);
        }
      } catch (err) {
        console.error("Error fetching resident data", err);
        setError("Error fetching resident data.");
      } finally {
        setLoading(false);
      }
    };

    fetchResidentData();
  }, []);

  const handleMaintenanceRequest = async (e) => {
    e.preventDefault();

    if (!residentData) {
      alert("Resident data not loaded yet. Please wait or refresh.");
      return;
    }

    try {
      const residentRequestData = {
        resident_id: residentData.resident_id,
        unit_id: residentData.unit_id,
      };

      const requestData = {
        urgency: maintenanceRequestUrgency,
        notes: maintenanceRequestNotes,
      };

      await api.post("/res/home/maintenance-request", {
        residentRequestData,
        requestData,
      });

      alert("Maintenance request submitted successfully!");

      setMaintenanceRequestNotes("");
      setMaintenanceRequestUrgency("");
    } catch (err) {
      console.error("Error submitting maintenance request:", err);
      alert("Failed to submit maintenance request.");
    }
  };

  if (loading) {
    return <p>Loading maintenance form...</p>;
  }

  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }

  return (
    <div>
      <h3>Submit Maintenance Request</h3>
      <form onSubmit={handleMaintenanceRequest}>
        
        <Priority />
        <Category />
        <Location />
        <Description />
        <AccessInstructions />
        <EntrancePermission />
        <Attachment />

        <button type="submit">Submit Request</button>
      </form>
    </div>
  );
});
