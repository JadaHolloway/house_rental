import React from "react";


import "./Styles.css";

export default React.memo(function MaintenanceHome( {} ){

    return (
        <div className="container">
            <h1>Welcome to maintenance home</h1>
            <div className="row"> 
                <div className="service-card">
                    <h3>Open Jobs</h3>
                </div>
                <div className="service-card">
                    <h3>My Jobs</h3>
                </div>
                <div className="service-card">
                    <h3>Contact Us</h3>
                </div>

            </div>

        </div>
    )
})