import { Outlet, Link } from "react-router-dom";

export default function MaintenanceLayout() {
  return (
    <div style={{ padding: "1.5rem" }}>
      <h1>Maintenance Portal</h1>
      <nav>
        <ul className="row" style={{ listStyle: "none", padding: 0 }}>
          <li className="nav-item"><Link to="/maintenance">Home</Link></li>
          <li className="nav-item"><Link to="/maintenance/open">Open Jobs</Link></li>
          <li className="nav-item"><Link to="/maintenance/assigned">Assigned Jobs</Link></li>
        </ul>
      </nav>
      <hr />
      <Outlet />
    </div>
  );
}
