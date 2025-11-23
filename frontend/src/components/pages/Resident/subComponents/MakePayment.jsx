import { useEffect, useState } from "react"
import api from "../../../../api";

export default function MakePayment() {
    const [outstandingBalance, setOutstandingBalance] = useState(0);
    const [monthlyBills, setMonthlyBills] = useState([]);

    useEffect(() => {
        const fetchOutstandingBalance = async () => {
            try {
                const res = await api.get('/res/home/payment-outstanding/13')
                setOutstandingBalance(res.data[0].current_balance)
                console.log(res.data[0])
            } catch (err) {
                console.error("Error fetching outstanding balance:", err)
            }
        }

        const fetchMonthlyBills = async () => {
            try {
                const res = await api.get(`/res/home/payment-monthlybills/13`)
                setMonthlyBills(res.data)
                console.log("res data is : ", res.data)
            } catch (err) {
                console.error("Error fetching monthly bills:", err)
            }
        }

        fetchOutstandingBalance();
        fetchMonthlyBills();
    }, [])

    const handlePayment = async (bill) => {
        try {
            const amountRemaining = bill.amount_remaining || bill.total_amount;
            
            const amountStr = window.prompt(
                `Bill Total: $${bill.total_amount}\nAmount Remaining: $${amountRemaining}\n\nEnter payment amount:`,
                amountRemaining
            );
            
            if (!amountStr) return;
            
            const amount = parseFloat(amountStr);
            if (isNaN(amount) || amount <= 0) {
                return alert("Invalid amount.");
            }
            
            if (amount > amountRemaining) {
                return alert(`Payment amount cannot exceed remaining balance of $${amountRemaining}`);
            }

            const paymentMethod = window.prompt("Payment method:", "card");
            const note = window.prompt("Add a note (optional):");

            const paymentData = {
                bill_id: bill.bill_id,
                resident_id: 13,
                amount_paid: amount,
                payment_method: paymentMethod || 'card',
                note: note || null
            };

            const response = await api.post('/res/home/payments', paymentData);
            
            alert(
                `Payment processed!\n` +
                `New Status: ${response.data.bill_status}\n` +
                `Remaining: $${response.data.amount_remaining.toFixed(2)}`
            );
            
            const res1 = await api.get('/res/home/payment-outstanding/13');
            setOutstandingBalance(res1.data[0].current_balance);
            
            const res2 = await api.get(`/res/home/payment-monthlybills/13`);
            setMonthlyBills(res2.data);
            
        } catch (err) {
            console.error("Error processing payment:", err);
            const errorMsg = err.response?.data?.message || err.message || "Unknown error";
            alert(`Payment failed: ${errorMsg}`);
        }
    };

    const getMontlyCharges = monthlyBills.reduce(
        (sum, bill) => sum + Number(bill.total_amount || 0), 
        0
    );

    return (
        <div>
            <div> 
                <h1>Outstanding Balance {outstandingBalance}</h1>
                <h2>As of {new Date().toLocaleDateString()}</h2>
            </div>

            <div>
                <table>
                    <thead>
                        <tr>
                            <th>Charge</th>
                            <th>Amount</th>
                            <th>Charged On</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Charge Type</td>
                            <td>Amount in numbers</td>
                            <td>Date you were Charged</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div> 
                <h1>This months montly charges</h1>
            </div>

            <div>
                <table>
                    <thead>
                        <tr>
                            <th>Charge</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {monthlyBills.map((bill, index) => (
                            <tr key={index}>
                                <td>Charge Amount: </td>
                                <td>{bill.total_amount}</td>
                            </tr>
                        ))}
                        <tr>
                            <td>Total Amount</td>
                            <td>{getMontlyCharges.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    )
}