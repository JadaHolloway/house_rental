import { Outlet, Link } from "react-router-dom";

export default function ManagerLayout() {
    return (
        <div style={{ padding: "1.5rem" }}>
        <h1>Manager Portal</h1>
        <nav>
            <ul className="row" style={{ listStyle: "none", padding: 0 }}>
            <li className="nav-item"><Link to="/manager">Home</Link></li>
            <li className="nav-item"><Link to="/manager/messages">Payments</Link></li>
            <li className="nav-item"><Link to="/manager/residents-view">Maintenance</Link></li>
            </ul>
        </nav>
        <hr />
        <Outlet />
        </div>
  );
}