
import api from "../../../../api"
import { useState, useEffect } from "react";
export default function PaymentHistory() {
    const [paymentHistory, setPaymentHistory] = useState([]);

    useEffect(() => {

        const fetchPaymentHistory = async () => {

            try {
                const res = await api.get('/res/home/payment-history/13')
                setPaymentHistory(res.data)
            } catch (err) {

                console.error("Error fetching payment history:", err)

            }
        }

        fetchPaymentHistory();
    }, [])

    return (
        <div>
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
                    {paymentHistory.map((payment) => (
                        <tr className="row" key={payment.id}>
                            <td>{payment.payment_date.slice(0, 10)}</td>
                            <td>{payment.bill_type}</td>
                            <td>{payment.total_amount}</td>
                            <td>{payment.amount_paid}</td>
                            <td>{payment.outstanding}</td>
                        </tr>
                    ))}
                </tbody>
                

            </table>


        </div>
    )
}