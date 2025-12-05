import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";

import ResidentLayout from "./routes/resident/_layout.jsx";
import ResidentHome from "./components/pages/Resident/ResidentHome.jsx";
import ResidentPaymentPage from "./components/pages/Resident/PaymentPage.jsx";
import MaintenancePage from "./components/pages/Resident/Maintenance.jsx";
import ResidentMessages from "./components/pages/Resident/Residentmessages.jsx";
import ResidentAnalytics from "./components/pages/Resident/Analytics/ResidentAnalytics.jsx";
import ResidentAppointments from "./components/pages/Resident/Appointments/ResidentAppointments.jsx";

import MaintenanceLayout from "./routes/maintenance/_layout.jsx";
import MaintenanceHome from "./components/pages/Maintenance/MaintenanceHome.jsx";
import OpenJobPage from "./components/pages/Maintenance/Jobs/OpenJobPage.jsx";
import AssignedJobPage from "./components/pages/Maintenance/Jobs/AssignedJobPage.jsx";

import ManagerLayout from "./routes/PropertyManager/_layout.jsx";
import AdminHome from "./components/pages/PropertyManager/AdminHome.jsx";
import AdminResident from "./components/pages/PropertyManager/Residents/AdminResident.jsx";
import UnitsDashboard from "./components/pages/PropertyManager/SubComponents/Units/UnitDashboard.jsx";
import AdminMessages from "./components/pages/PropertyManager/AdminMessages.jsx";
import AdminAppointments from "./components/pages/PropertyManager/Appointments/AdminAppointments.jsx";
import BillingPage from "./components/pages/PropertyManager/Bills/BillingPage.jsx";
import AdminWorkersPage from "./components/pages/PropertyManager/MaintenanceWorkers/AdminWorkersPage.jsx";
import AdminPropertyManagers from "./components/pages/PropertyManager/PropertyManagers/AdminPropertyManager.jsx";
import AdminAnalytics from "./components/pages/PropertyManager/Analytics/AdminAnalytics.jsx";

// Auth pages
import LoginPage from "./components/pages/Auth/LoginPage.jsx";
import SignupPage from "./components/pages/Auth/SignupPage.jsx";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Render error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "20px", textAlign: "center" }}>
          <h1>Something went wrong.</h1>
          <p>Please refresh the page or contact support.</p>
          <button onClick={() => window.location.reload()}>Refresh Page</button>
        </div>
      );
    }

    return this.props.children;
  }
}

const ProtectedRoute = ({ element, role }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    if (userRole === "Resident") return <Navigate to="/resident" replace />;
    if (userRole === "Maintenance Worker") return <Navigate to="/maintenance" replace />;
    if (userRole === "Property Manager") return <Navigate to="/manager" replace />;
    
    return <Navigate to="/login" replace />;
  }

  return element;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "/resident",
    element: <ProtectedRoute element={<ResidentLayout />} role="Resident" />,
    children: [
      { index: true, element: <ResidentHome /> },
      { path: "payments", element: <ResidentPaymentPage /> },
      { path: "maintenance", element: <MaintenancePage /> },
      { path: "messages", element: <ResidentMessages />},
      { path: "analytics", element: <ResidentAnalytics />},
      { path: "appointments", element: <ResidentAppointments />}

    ],
  },
  {
    path: "/maintenance",
    element: <ProtectedRoute element={<MaintenanceLayout />} role="Maintenance Worker" />,
    children: [
      { index: true, element: <MaintenanceHome /> },
      { path: "open", element: <OpenJobPage /> },
      { path: "assigned", element: <AssignedJobPage /> },
    ],
  },
  {
    path: "/manager",
    element: <ProtectedRoute element={<ManagerLayout />} role="Property Manager" />,
    children: [
      { index: true, element: <AdminHome /> },
      { path: "residents", element: <AdminResident /> },
      { path: "units", element: <UnitsDashboard /> },
      { path: "messages", element: <AdminMessages /> },
      { path: "appointments", element: <AdminAppointments /> },
      { path: "billing", element: <BillingPage /> },
      { path: "workers", element: <AdminWorkersPage /> },
      { path: "property-managers", element: <AdminPropertyManagers /> },
      { path: "analytics", element: <AdminAnalytics /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </React.StrictMode>
);