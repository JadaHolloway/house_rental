import { Outlet, Link } from "react-router-dom";

export default function ManagerLayout() {
    return (
        <div style={{ padding: "1.5rem" }}>
        <h1>Manager Portal</h1>
        <nav>
            <ul className="row" style={{ listStyle: "none", padding: 0 }}>
                <li className="nav-item"><Link to="/manager">Home</Link></li>
                <li className="nav-item"><Link to="/manager/residents">Residents</Link></li>
                <li className="nav-item"><Link to="/manager/units">Units</Link></li>
                <li className="nav-item"><Link to="/manager/messages">Messages</Link></li>
                <li className="nav-item"><Link to="/manager/appointments">Appointments</Link></li>
                <li className="nav-item"><Link to="/manager/billing">Billing</Link></li>
                <li className="nav-item"><Link to="/manager/workers">Maintenance Workers</Link></li>
                <li className="nav-item"><Link to="/manager/property-managers">Property Managers</Link></li>
                <li className="nav-item"><Link to="/manager/analytics">Analytics</Link></li>
           
            </ul>
        </nav>
        <hr />
        <Outlet />
        </div>
  );
}