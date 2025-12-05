import React, { useState } from "react";
import api from "../../../../api";
import "./Styles/BillingPage.css";

export default function BillingPage() {
  const [billType, setBillType] = useState("rent");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!billType || !dueDate) {
      setError("Bill type and due date are required.");
      return;
    }

    try {
      setSubmitting(true);

      const res = await api.post("/pm/bills/post-all", {
        bill_type: billType,
        due_date: dueDate, // "YYYY-MM-DD"
      });

      setSuccess(res.data?.message || "Bills posted successfully for all units.");
    } catch (err) {
      console.error("Error posting bills:", err);
      setError(
        err.response?.data?.message ||
          "Error posting bills for all units. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pm-billing-page">
      <header className="pm-billing-header">
        <div>
          <h1 className="pm-billing-title">Billing</h1>
          <p className="pm-billing-subtitle">
            Post a bill for all units in the building.
          </p>
        </div>
      </header>

      {error && (
        <div className="pm-billing-alert pm-billing-alert--error">
          {error}
        </div>
      )}
      {success && (
        <div className="pm-billing-alert pm-billing-alert--success">
          {success}
        </div>
      )}

      <form className="pm-billing-form" onSubmit={handleSubmit}>
        <label className="pm-billing-form__field">
          <span className="pm-billing-form__label">Bill Type</span>
          <select
            value={billType}
            onChange={(e) => setBillType(e.target.value)}
          >
            <option value="rent">Rent</option>
            <option value="water">Water</option>
            <option value="electricity">Electricity</option>
            <option value="internet">Internet</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label className="pm-billing-form__field">
          <span className="pm-billing-form__label">Due Date</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </label>

        <button
          type="submit"
          className="pm-billing-form__submit"
          disabled={submitting}
        >
          {submitting ? "Posting bills..." : "Post Bill for All Units"}
        </button>
      </form>
    </div>
  );
}
