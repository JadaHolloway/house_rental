import { useEffect, useState } from "react";
import api from "../../../../api";

const styles = {
  page: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "1.5rem",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  sectionTitle: {
    fontSize: "1.5rem",
    marginBottom: "0.5rem",
  },
  balanceCard: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "1rem 1.5rem",
    marginBottom: "1.5rem",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    backgroundColor: "#fafafa",
  },
  balanceAmount: {
    fontSize: "2rem",
    fontWeight: 700,
    margin: "0.25rem 0",
  },
  muted: {
    color: "#666",
    fontSize: "0.9rem",
  },
  customPayRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
    alignItems: "center",
    marginTop: "1rem",
  },
  input: {
    padding: "0.4rem 0.6rem",
    borderRadius: "4px",
    border: "1px solid #ccc",
    fontSize: "0.95rem",
  },
  buttonPrimary: {
    padding: "0.45rem 0.9rem",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#2563eb",
    color: "white",
    fontSize: "0.95rem",
  },
  buttonSmall: {
    padding: "0.3rem 0.6rem",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#16a34a",
    color: "white",
    fontSize: "0.85rem",
  },
  tableWrapper: {
    marginTop: "1.5rem",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.95rem",
  },
  th: {
    textAlign: "left",
    padding: "0.5rem 0.4rem",
    borderBottom: "2px solid #ddd",
  },
  td: {
    padding: "0.45rem 0.4rem",
    borderBottom: "1px solid #eee",
  },
  totalRow: {
    fontWeight: 600,
    backgroundColor: "#f9fafb",
  },
  error: {
    color: "red",
  },
};

export default function MakePayment() {
  const [outstandingBalance, setOutstandingBalance] = useState(0);
  const [monthlyBills, setMonthlyBills] = useState([]);
  const [paymentAmounts, setPaymentAmounts] = useState({}); // bill_id -> amount string
  const [customAmount, setCustomAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const residentId = localStorage.getItem("residentId");
    console.log("MakePayment: residentId from localStorage =", residentId);

    if (!residentId) {
      setError("No resident id found. Please log in again.");
      return;
    }

    const fetchOutstandingBalance = async () => {
      try {
        const res = await api.get(`/res/home/payment-outstanding/${residentId}`);
        console.log("MakePayment: outstanding response =", res.data);
        setOutstandingBalance(res.data[0]?.current_balance ?? 0);
      } catch (err) {
        console.error("Error fetching outstanding balance:", err);
        setError("Error fetching outstanding balance");
      }
    };

    const fetchMonthlyBills = async () => {
      try {
        const res = await api.get(
          `/res/home/payment-monthlybills/${residentId}`
        );
        console.log("MakePayment: monthly bills response =", res.data);
        const bills = res.data || [];
        setMonthlyBills(bills);

        const initialAmounts = {};
        bills.forEach((bill) => {
          const amountRemaining =
            bill.amount_remaining ?? bill.total_amount ?? 0;
          initialAmounts[bill.bill_id] = String(amountRemaining);
        });
        setPaymentAmounts(initialAmounts);
      } catch (err) {
        console.error("Error fetching monthly bills:", err);
        setError("Error fetching monthly bills");
      }
    };

    fetchOutstandingBalance();
    fetchMonthlyBills();
  }, []);

  const refreshData = async (residentId) => {
    const res1 = await api.get(
      `/res/home/payment-outstanding/${residentId}`
    );
    setOutstandingBalance(res1.data[0]?.current_balance ?? 0);

    const res2 = await api.get(
      `/res/home/payment-monthlybills/${residentId}`
    );
    const updatedBills = res2.data || [];
    setMonthlyBills(updatedBills);

    const updatedAmounts = {};
    updatedBills.forEach((b) => {
      const remaining = b.amount_remaining ?? b.total_amount ?? 0;
      updatedAmounts[b.bill_id] = String(remaining);
    });
    setPaymentAmounts(updatedAmounts);
  };

  const handlePayment = async (bill, amountOverride) => {
    try {
      const residentId = localStorage.getItem("residentId");
      if (!residentId) {
        return alert("No resident id found. Please log in again.");
      }

      const rawAmount =
        amountOverride ??
        paymentAmounts[bill.bill_id] ??
        bill.amount_remaining ??
        bill.total_amount ??
        0;

      const amount = parseFloat(rawAmount);
      if (isNaN(amount) || amount <= 0) {
        return alert("Please enter a valid payment amount.");
      }

      const amountRemaining =
        bill.amount_remaining ?? bill.total_amount ?? 0;

      if (amount > amountRemaining) {
        return alert(
          `Payment amount cannot exceed remaining balance of $${amountRemaining}`
        );
      }

      const paymentData = {
        bill_id: bill.bill_id,
        resident_id: Number(residentId),
        amount_paid: amount,
        payment_method: "card",
        note: null,
      };

      const response = await api.post("/res/home/payments", paymentData);

      alert(
        `Payment processed!\n` +
          `New Status: ${response.data.bill_status}\n` +
          `Remaining: $${response.data.amount_remaining.toFixed(2)}`
      );

      await refreshData(residentId);
    } catch (err) {
      console.error("Error processing payment:", err);
      const errorMsg =
        err.response?.data?.message || err.message || "Unknown error";
      alert(`Payment failed: ${errorMsg}`);
    }
  };

  const handleCustomPayment = async () => {
    const amount = parseFloat(customAmount);
    if (isNaN(amount) || amount <= 0) {
      return alert("Please enter a valid custom payment amount.");
    }
    if (amount > outstandingBalance) {
      return alert(
        `Custom payment cannot exceed total outstanding balance of $${outstandingBalance.toFixed(
          2
        )}`
      );
    }

    const targetBill = monthlyBills.find((b) => {
      const remaining = b.amount_remaining ?? b.total_amount ?? 0;
      return remaining > 0;
    });

    if (!targetBill) {
      return alert("No open charges to apply this payment to.");
    }

    await handlePayment(targetBill, amount);
    setCustomAmount("");
  };

  const monthlyCharges = monthlyBills.reduce(
    (sum, bill) => sum + Number(bill.total_amount || 0),
    0
  );

  if (error) {
    return (
      <div style={styles.page}>
        <h1>Make Payment</h1>
        <p style={styles.error}>{error}</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.balanceCard}>
        <h2 style={styles.sectionTitle}>Outstanding Balance</h2>
        <div style={styles.balanceAmount}>
          ${Number(outstandingBalance).toFixed(2)}
        </div>
        <div style={styles.muted}>
          As of {new Date().toLocaleDateString()}
        </div>

        <div style={styles.customPayRow}>
          <span>Custom payment amount:</span>
          <input
            type="number"
            min="0"
            step="0.01"
            style={styles.input}
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="e.g. 250.00"
          />
          <button style={styles.buttonPrimary} onClick={handleCustomPayment}>
            Pay Toward Balance
          </button>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <h2 style={styles.sectionTitle}>This month&apos;s charges</h2>

        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Charge</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Pay Amount</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {monthlyBills.map((bill) => (
              <tr key={bill.bill_id}>
                <td style={styles.td}>{bill.bill_type}</td>
                <td style={styles.td}>
                  ${Number(bill.total_amount).toFixed(2)}
                </td>
                <td style={styles.td}>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    style={styles.input}
                    value={paymentAmounts[bill.bill_id] ?? ""}
                    onChange={(e) =>
                      setPaymentAmounts((prev) => ({
                        ...prev,
                        [bill.bill_id]: e.target.value,
                      }))
                    }
                  />
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.buttonSmall}
                    onClick={() => handlePayment(bill)}
                  >
                    Pay
                  </button>
                </td>
              </tr>
            ))}
            <tr style={styles.totalRow}>
              <td style={styles.td}>Total Amount</td>
              <td style={styles.td}>${monthlyCharges.toFixed(2)}</td>
              <td style={styles.td} colSpan={2} />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
