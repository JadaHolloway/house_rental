import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";

import ResidentLayout from "./routes/resident/_layout.jsx";
import ResidentHome from "./components/pages/Resident/ResidentHome.jsx";
import ResidentPaymentPage from "./components/pages/Resident/PaymentPage.jsx";
import MaintenancePage from "./components/pages/Resident/Maintenance.jsx";

import MaintenanceLayout from "./routes/maintenance/_layout.jsx";
import MaintenanceHome from "./components/pages/Maintenance/MaintenanceHome.jsx";
import OpenJobPage from "./components/pages/Maintenance/OpenJobPage.jsx";
import AssignedJobPage from "./components/pages/Maintenance/AssignedJobPage.jsx";

import ManagerLayout from "./routes/PropertyManager/_layout.jsx";
import AdminHome from "./components/pages/PropertyManager/AdminHome.jsx";
import AdminMessages from "./components/pages/PropertyManager/AdminMessages.jsx";

// Auth pages
import LoginPage from "./components/pages/Auth/LoginPage.jsx";
import SignupPage from "./components/pages/Auth/SignupPage.jsx";

// --- FIX 1: Proper Error Boundary (Must be a Class Component) ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service
    console.error("Render error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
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

// --- FIX 2: Improved Protected Route Logic ---
const ProtectedRoute = ({ element, role }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");

  // 1. If not logged in at all, go to Login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. If logged in but accessing the wrong role's area
  if (role && userRole !== role) {
    // Redirect the user to their appropriate dashboard instead of Login
    if (userRole === "Resident") return <Navigate to="/resident" replace />;
    if (userRole === "Maintenance Worker") return <Navigate to="/maintenance" replace />;
    if (userRole === "Property Manager") return <Navigate to="/manager" replace />;
    
    // If role is unrecognized, force login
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
      { path: "messages", element: <AdminMessages /> },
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