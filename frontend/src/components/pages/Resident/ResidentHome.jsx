import { useState, useEffect } from "react";
import api from "../../../api";

import "./Styles/Styles.css";

export default function ResidentHome() {

    const [residentData, setResidentData] = useState({});

    const [maintenanceRequestNotes, setMaintenanceRequestNotes] = useState("");
    const [maintenanceRequestUrgency, setMaintenanceRequestUrgency] = useState("");

    useEffect(() => {

        const fetchResidentData = async () => {

            try {

                const res = await api.get('/res/home/13')
                setResidentData(res.data[0])
                console.log(res.data[0])
                
            } catch (err) {
                console.error("Error fetching resident data")
            }
        }

        fetchResidentData();

    }, [])

    const handlePayment = async (bill) => {
  try {
    // Calculate amount remaining
    const amountRemaining = bill.amount_remaining || bill.total_amount;
    
    // Prompt for payment amount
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

    // Optional: prompt for payment method
    const paymentMethod = window.prompt(
      "Payment method (optional):",
      "card"
    );

    // Optional: prompt for note
    const note = window.prompt("Add a note (optional):");

    const paymentData = {
      bill_id: bill.bill_id,
      resident_id: residentData.resident_id,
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
    
    
  } catch (err) {
    console.error("Error processing payment:", err);
    const errorMsg = err.response?.data?.message || err.message || "Unknown error";
    alert(`Payment failed: ${errorMsg}`);
  }
};

    const handleMaintenanceRequest = (e) => {
        e.preventDefault()

        const submitRequest = async () => {
            try {

                const residentRequestData = {
                    resident_id: residentData.resident_id,
                    unit_id: residentData.unit_id
                }

                const requestData = {
                    urgency: maintenanceRequestUrgency,
                    notes: maintenanceRequestNotes
                }

                await api.post('/res/home/maintenance-request', { residentRequestData: residentRequestData, requestData: requestData })


            } catch (err) {
                console.error("Error submitting maintenance request:", err)
            }
        }

        submitRequest();
    }

    return (
        <div className="container">
            <h1>Resident Portal</h1>
            <h2>Welcome {residentData.name}</h2>
            <nav>
                <ul className="row">
                    <li className="nav-item">Home</li>
                    <li className="nav-item">Payments</li>
                    <li className="nav-item">Lease</li>
                    <li className="nav-item">Maintenance</li>
                </ul>
            </nav>




            <div className="row"> 
                <div className="service-card">
                    <h3>Make Payments</h3>
                </div>
                <div className="service-card">
                    <h3>Maintenance</h3>
                </div>
                <div className="service-card">
                    <h3>Contact Us</h3>
                </div>

            </div>
            <div>
                <h3>Amount Due {residentData.amount}</h3>
                <button onClick={(e) => handlePayment(e)}>Pay Now</button>

            </div>
            
            <div>
                <h3>Submit Maintenance Request</h3>
                <form onSubmit={(e) => handleMaintenanceRequest(e)}>
                    <textarea placeholder="Describe the issue" value={maintenanceRequestNotes} 
                        onChange={(e) => setMaintenanceRequestNotes(e.target.value)} required
                    />
                    <select value={maintenanceRequestUrgency} onChange={(e) => setMaintenanceRequestUrgency(e.target.value)} required>
                        <option value="">Select Urgency</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                    <button type="submit">Submit Request</button>
                </form>
 

            </div>
            
        </div>
    )
}