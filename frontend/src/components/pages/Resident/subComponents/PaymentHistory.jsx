import { useState, useEffect } from "react";
import api from "../../../../api";

export default function PaymentHistory() {
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPaymentHistory = async () => {
      try {
        const residentId = localStorage.getItem("residentId");
        console.log("PaymentHistory: residentId from localStorage =", residentId);

        if (!residentId) {
          setError("No resident id found. Please log in again.");
          return;
        }

        const res = await api.get(`/res/home/payment-history/${residentId}`);
        console.log("PaymentHistory data:", res.data);
        setPaymentHistory(res.data || []);
      } catch (err) {
        console.error("Error fetching payment history:", err);
        setError("Error fetching payment history.");
      }
    };

    fetchPaymentHistory();
  }, []);

  if (error) {
    return (
      <div>
        <h2>Payment History</h2>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Payment History</h2>
      <table>
        <thead>
          <tr className="row">
            <th>Date</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Outstanding</th>
          </tr>
        </thead>
        <tbody>
          {paymentHistory.map((payment, idx) => {
            const date =
              payment.payment_date != null
                ? payment.payment_date.slice(0, 10)
                : "N/A";

            return (
              <tr className="row" key={payment.bill_id ?? idx}>
                <td>{date}</td>
                <td>{payment.bill_type ?? "N/A"}</td>
                <td>{payment.total_amount ?? 0}</td>
                <td>{payment.amount_paid ?? 0}</td>
                <td>{payment.outstanding ?? 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
