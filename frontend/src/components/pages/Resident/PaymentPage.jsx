
import PaymentHistory from "./subComponents/PaymentHistory"
import MakePayment from "./subComponents/MakePayment"
export default function ResidentPaymentPage() {

    return (
        <div>
            <h1>Payments</h1>
            <nav>
                <ul className="row" >
                    <li className="nav-item">Make Payment</li>
                    <li className="nav-item">Payment History</li>
                </ul>
            </nav>

            <MakePayment />
            <PaymentHistory />


            
        </div>
    )
}