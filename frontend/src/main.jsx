import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";

// Import your layouts & pages manually
import ResidentLayout from "./routes/resident/_layout.jsx";
import ResidentHome from "./components/pages/Resident/ResidentHome.jsx";
import ResidentPaymentPage from "./components/pages/Resident/PaymentPage.jsx";
import Maintenance from "./components/pages/Resident/Maintenance.jsx";


import MaintenanceLayout from "./routes/maintenance/_layout.jsx";
import MaintenanceHome from "./components/pages/Maintenence/MaintenanceHome.jsx";
import OpenJobPage from "./components/pages/Maintenence/OpenJobPage.jsx";
import AssignedJobPage from "./components/pages/Maintenence/AssignedJobPage.jsx";


import ManagerLayout from "./routes/PropertyManager/_layout.jsx";
import AdminHome from "./components/pages/PropertyManager/AdminHome.jsx";
import AdminMessages from "./components/pages/PropertyManager/AdminMessages.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/resident" replace />,
  },
  {
    path: "/resident",
    element: <ResidentLayout />,
    children: [
      { index: true, element: <ResidentHome /> },
      { path: "payments", element: <ResidentPaymentPage /> },
      { path: "maintenance", element: <Maintenance /> },
      
    ],
  },
  {
    path: "/maintenance",
    element: <MaintenanceLayout />,
    children: [
      { index: true, element: <MaintenanceHome /> },
      { path: "open", element: <OpenJobPage /> },
      { path: "assigned", element: <AssignedJobPage /> },
      
    ],
  },
  {
    path: "/manager",
    element: <ManagerLayout />,
    children: [
      {index: true, element: <AdminHome />},
      { path: "messages" , element: <AdminMessages />}
    ]

  }
]);


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
