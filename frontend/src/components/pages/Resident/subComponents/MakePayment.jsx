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
                console.log( res.data[0])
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



    const getMontlyCharges = monthlyBills.reduce(
        (sum, bill) => sum + Number(bill.total_amount || 0), 
        0
    );

    return (
        <div>
            <div > 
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


            <div > 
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