import { useState, useEffect } from "react";
import api from "../../../api";
import { Link } from "react-router-dom";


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
                console.log("I just added this", res.data[0])
                
            } catch (err) {
                console.error("Error fetching resident data")
            }
        }

        fetchResidentData();

    }, [])

    const handlePayment = (e) => {
        e.preventDefault()

        alert("Payment Processed!")
    }

    
    return (
        <div className="container">
            <h2>Welcome {residentData.name}</h2>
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
            
            
            
        </div>
    )
}