import { useEffect, useState } from "react";
import api from "../../../../api";
import AnalyticsCard from "./AnalyticsCard";
import "./AdminAnalytics.css";

const QUARTER_MONTH_LABELS = {
  1: "Jan – Mar",
  2: "Apr – Jun",
  3: "Jul – Sep",
  4: "Oct – Dec",
};

export default function AdminAnalytics() {
  const [occupancy, setOccupancy] = useState(null);
  const [monthlyProfit, setMonthlyProfit] = useState(null);
  const [messageStats, setMessageStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1..12

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const [occRes, profitRes, msgRes] = await Promise.all([
          api.get("/pm/analytics/occupancy/quarterly", {
            params: { year: currentYear },
          }),
          api.get("/pm/analytics/payments/monthly-profit", {
            params: { year: currentYear, month: currentMonth },
          }),
          api.get("/pm/analytics/messages/average-per-day"),
        ]);

        setOccupancy(occRes.data || null);
        setMonthlyProfit(profitRes.data || null);
        setMessageStats(msgRes.data || null);
      } catch (err) {
        console.error("Error loading admin analytics:", err);
        setError("Error loading analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
    
  }, []); 

  const formatCurrency = (val) =>
    val == null ? "—" : `$${Number(val).toFixed(2)}`;

  const formatYearMonth = (year, month) => {
    if (!year || !month) return "";
    const m = String(month).padStart(2, "0");
    return `${year}-${m}`;
  };

  return (
    <div className="analytics-page">
      <div className="analytics-header-row">
        <h1 className="analytics-title">Portfolio Analytics</h1>
      </div>

      {error && <div className="analytics-error">{error}</div>}

      <div className="analytics-grid">
        <AnalyticsCard
          title={`Max Occupied Units${
            occupancy?.year ? ` (${occupancy.year})` : ""
          }`}
          value={occupancy ? occupancy.max_occupancy : null}
          subtitle="Highest number of occupied units in any quarter"
          loading={loading}
        />

        <AnalyticsCard
          title={`Min Occupied Units${
            occupancy?.year ? ` (${occupancy.year})` : ""
          }`}
          value={occupancy ? occupancy.min_occupancy : null}
          subtitle="Lowest number of occupied units in any quarter"
          loading={loading}
        />

        <AnalyticsCard
          title="Monthly Profit"
          value={
            monthlyProfit ? formatCurrency(monthlyProfit.profit) : null
          }
          subtitle={
            monthlyProfit
              ? `For ${formatYearMonth(
                  monthlyProfit.year,
                  monthlyProfit.month
                )}`
              : `For ${formatYearMonth(currentYear, currentMonth)}`
          }
          loading={loading}
        />

        <AnalyticsCard
          title="Revenue vs Expenses"
          value={
            monthlyProfit
              ? `${formatCurrency(
                  monthlyProfit.total_revenue
                )} / ${formatCurrency(monthlyProfit.total_expenses)}`
              : null
          }
          subtitle="Revenue / Expenses this month"
          loading={loading}
        />

        <AnalyticsCard
          title="Avg Messages Per Day"
          value={
            messageStats
              ? Number(messageStats.average_per_day).toFixed(1)
              : null
          }
          subtitle={
            messageStats
              ? `${messageStats.total_messages} messages over ${messageStats.days_span} active day(s)`
              : undefined
          }
          loading={loading}
        />
      </div>

      {occupancy && occupancy.perQuarter && occupancy.perQuarter.length > 0 && (
        <section className="analytics-section">
            <h2 className="analytics-section-title">
            Quarterly Occupancy Breakdown
            </h2>
            <table className="analytics-table">
            <thead>
                <tr>
                <th>Quarter</th>
                <th>Months</th>
                <th>Occupied Units</th>
                </tr>
            </thead>
            <tbody>
                {occupancy.perQuarter.map((q) => (
                <tr key={q.quarter}>
                    <td>{`Q${q.quarter}`}</td>
                    <td className="analytics-months">
                    {QUARTER_MONTH_LABELS[q.quarter] ?? "—"}
                    </td>
                    <td>{q.occupied_units}</td>
                </tr>
                ))}
            </tbody>
            </table>
        </section>
    )}
    </div>
  );
}
