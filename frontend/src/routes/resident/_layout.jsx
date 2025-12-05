import { Outlet, Link } from "react-router-dom";

export default function ResidentLayout() {
  return (
    <div style={{ padding: "1.5rem" }}>
      <h1>Resident Portal</h1>
      <nav>
        <ul className="row" style={{ listStyle: "none", padding: 0 }}>
          <li className="nav-item"><Link to="/resident">Home</Link></li>
          <li className="nav-item"><Link to="/resident/payments">Payments</Link></li>
          <li className="nav-item"><Link to="/resident/maintenance">Maintenance</Link></li>
          <li className="nav-item"><Link to="/resident/messages">Messages</Link></li>
          <li className="nav-item"><Link to="/resident/analytics">Analytics</Link></li>
          <li className="nav-item"><Link to="/resident/appointments">Appointments</Link></li>
        </ul>
      </nav>
      <hr />
      <Outlet />
    </div>
  );
}
