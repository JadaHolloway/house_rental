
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
                            <td key={`${payment.id}-${payment.payment_date}`}>{payment.payment_date.slice(0, 10)}</td>
                            <td key={`${payment.id}-${payment.bill_type}`}>{payment.bill_type}</td>
                            <td key={`${payment.id}-${payment.total_amount}`}>{payment.total_amount}</td>
                            <td key={`${payment.id}-${payment.amount_paid}`}>{payment.amount_paid}</td>
                            <td key={`${payment.id}-${payment.outstanding}`}>{payment.outstanding}</td>
                        </tr>
                    ))}
                </tbody>
                

            </table>


        </div>
    )
}