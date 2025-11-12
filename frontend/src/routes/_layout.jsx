import { Outlet } from "react-router-dom";

export default function RootLayout() {
  return (
    <div>
      <Outlet /> {/* renders the resident section */}
    </div>
  );
}
