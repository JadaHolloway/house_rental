import { useState } from "react";
import api from "../../../api";
import "./AdminHome.css";

export default function ResidentBillForm({ resident, onSuccess }) {
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [billType, setBillType] = useState("rent");
  const [submitting, setSubmitting] = useState(false);

  const handleCreateBill = async (e) => {
    e.preventDefault();

    try {
      if (!resident.unit_id || !resident.resident_id) {
        return alert("Missing unit_id or resident_id for this resident.");
      }

      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount) || numericAmount <= 0) {
        return alert("Invalid amount. Please enter a positive number.");
      }

      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(dueDate)) {
        return alert("Invalid date format. Please use YYYY-MM-DD.");
      }

      const validTypes = ["rent", "water", "electric", "maintenance", "other"];
      if (!validTypes.includes(billType)) {
        return alert(
          "Invalid bill type. Must be: rent, water, electric, maintenance, or other"
        );
      }

      const payload = {
        unit_id: resident.unit_id,
        resident_id: resident.resident_id,
        bill_type: billType,
        total_amount: numericAmount,
        due_date: dueDate,
      };

      setSubmitting(true);
      await api.post("pm/bills", payload); // -> /api/pm/bills
      alert(`Bill created successfully for ${resident.name}`);

      setAmount("");
      setDueDate("");
      setBillType("rent");
      onSuccess?.();
    } catch (err) {
      console.error("Error creating bill:", err);
      const errorMsg =
        err.response?.data?.message || err.message || "Unknown error";
      alert(`Failed to create bill: ${errorMsg}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="bill-form" onSubmit={handleCreateBill}>
      <div className="bill-form-row">
        <div className="bill-form-field">
          <label className="bill-form-label">Amount</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="bill-form-input"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="bill-form-field">
          <label className="bill-form-label">Due date (YYYY-MM-DD)</label>
          <input
            type="text"
            placeholder="2025-12-01"
            className="bill-form-input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        <div className="bill-form-field">
          <label className="bill-form-label">Bill type</label>
          <select
            className="bill-form-input"
            value={billType}
            onChange={(e) => setBillType(e.target.value)}
          >
            <option value="rent">Rent</option>
            <option value="water">Water</option>
            <option value="electric">Electric</option>
            <option value="maintenance">Maintenance</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="bill-form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? "Posting..." : "Post Bill"}
          </button>
        </div>
      </div>
    </form>
  );
}
