import { useEffect, useState } from "react";
import api from "../../../../../api"; 
import UnitCard from "./UnitCard";

export default function UnitsDashboard() {
  const [units, setUnits] = useState([]);  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("all"); 
  const [bedsInput, setBedsInput] = useState("");
  const [bedsFilter, setBedsFilter] = useState(null); 

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        setLoading(true);
        setError("");

        let url = "/pm/units";

        switch (activeFilter) {
          case "full":
            url = "/pm/units/full";
            break;
          case "available":
            url = "/pm/units/available";
            break;
          case "beds":
            if (!bedsFilter) {
              setUnits([]);
              setLoading(false);
              return;
            }
            url = `/pm/units/beds/${bedsFilter}`;
            break;
          case "all":
          default:
            url = "/pm/units";
        }

        const res = await api.get(url);

        console.log("Units API response:", url, res.data);

        const data = res.data;

        if (Array.isArray(data)) {
          setUnits(data);
        } else if (data && Array.isArray(data.units)) {
          setUnits(data.units);
        } else {
          setUnits([]);
        }
      } catch (err) {
        console.error("Error fetching units:", err);
        setError("Error fetching units");
        setUnits([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUnits();
  }, [activeFilter, bedsFilter]);

  const handleBedsSubmit = (e) => {
    e.preventDefault();
    const n = parseInt(bedsInput, 10);
    if (Number.isNaN(n) || n <= 0) {
      setError("Please enter a valid positive number of beds.");
      return;
    }
    setError("");
    setBedsFilter(n);
    setActiveFilter("beds");
  };

  const hasUnits = Array.isArray(units) && units.length > 0;

  return (
    <div className="units-dashboard">
      <h2>Units Overview</h2>

      <div className="units-filters">
        <button
          type="button"
          className={activeFilter === "all" ? "active" : ""}
          onClick={() => setActiveFilter("all")}
        >
          All Units
        </button>
        <button
          type="button"
          className={activeFilter === "full" ? "active" : ""}
          onClick={() => setActiveFilter("full")}
        >
          Fully Occupied
        </button>
        <button
          type="button"
          className={activeFilter === "available" ? "active" : ""}
          onClick={() => setActiveFilter("available")}
        >
          Has Availability
        </button>

        <form onSubmit={handleBedsSubmit} className="beds-filter-form">
          <label htmlFor="bedsInput">
            Beds:
            <input
              id="bedsInput"
              type="number"
              min="1"
              value={bedsInput}
              onChange={(e) => setBedsInput(e.target.value)}
            />
          </label>
          <button type="submit">Filter</button>
        </form>
      </div>

      {loading && <p>Loading units...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && hasUnits && (
        <div className="units-card-grid">
          {units.map((unit) => (
            <UnitCard key={unit.unit_id} unit={unit} />
          ))}
        </div>
      )}

      {!loading && !error && !hasUnits && (
        <p>No units found for this filter.</p>
      )}
    </div>
  );
}
