import { useState, useEffect } from "react";
import AdminHome from "./components/pages/PropertyManager/AdminHome";
import ResidentHome from "./components/pages/Resident/ResidentHome";
import ResidentPaymentPage from "./components/pages/Resident/PaymentPage";

export default function App() {

  
  return (
    <div style={{ padding: 24 }}>
      <ResidentPaymentPage />
      {/* <ResidentHome /> */}
      <ResidentHome />
      {/* <AdminHome /> */}

    </div>
  );
}
