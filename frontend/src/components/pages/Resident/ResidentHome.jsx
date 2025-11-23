import { useState, useEffect } from "react";
import api from "../../../api";

import "./Styles/Styles.css";

export default function ResidentHome() {

    const [residentData, setResidentData] = useState({});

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
            </div>
            
        </div>
    )
}