import { useEffect, useState } from "react";
import api from "../../../../api";
import AnalyticsCard from "./AnalyticsCard";

const styles = {
  page: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "1.5rem",
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: "1rem",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 700,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem",
  },
  error: {
    color: "red",
    marginBottom: "0.75rem",
  },
};

export default function ResidentAnalytics() {
  const [avgDaysToPay, setAvgDaysToPay] = useState(null);
  const [rentAnalytics, setRentAnalytics] = useState(null);
  const [waterAnalytics, setWaterAnalytics] = useState(null);
  const [residentInfo, setResidentInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const residentId = localStorage.getItem("residentId");

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!residentId) {
        setError("No resident id found. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          avgRes,
          rentRes,
          waterRes,
          resInfoRes,
        ] = await Promise.all([
          api.get("/res/home/analytics/avg-time-to-pay"),
          api.get("/res/home/analytics/bill/rent"),
          api.get("/res/home/analytics/bill/water"), 
          api.get(`/res/home/${residentId}`),
        ]);

        setAvgDaysToPay(avgRes.data?.avg_days_to_pay ?? null);
        setRentAnalytics(rentRes.data || null);
        setWaterAnalytics(waterRes.data || null);
        setResidentInfo(Array.isArray(resInfoRes.data) ? resInfoRes.data[0] : null);
      } catch (err) {
        console.error("Error loading resident analytics:", err);
        setError("Error loading analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [residentId]);

  const formatDays = (val) =>
    val == null ? "—" : `${Number(val).toFixed(1)} days`;

  const formatCurrency = (val) =>
    val == null ? "—" : `$${Number(val).toFixed(2)}`;

  return (
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <h1 style={styles.title}>Your Analytics</h1>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.grid}>
        <AnalyticsCard
          title="Average Time to Pay"
          value={formatDays(avgDaysToPay)}
          subtitle="Average days between bill date and payment date"
          loading={loading}
        />

        

        <AnalyticsCard
          title="Water Bill Range"
          value={
            waterAnalytics
              ? `${formatCurrency(waterAnalytics.min_bill)} – ${formatCurrency(
                  waterAnalytics.max_bill
                )}`
              : "—"
          }
          subtitle="Smallest to largest water bill on record"
          loading={loading}
        />

        <AnalyticsCard
          title="Your Current Rent Balance"
          value={
            residentInfo
              ? formatCurrency(residentInfo.amount)
              : "—"
          }
          subtitle={
            residentInfo
              ? `For unit ${residentInfo.unit_id}`
              : undefined
          }
          loading={loading}
        />
      </div>
    </div>
  );
}
