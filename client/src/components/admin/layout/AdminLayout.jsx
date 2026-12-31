
import { useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import "../../../styles/admin-theme.css";
import "./AdminLayout.css";

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  
  const handleToggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  return (
    <div className={`admin-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      <AdminSidebar
        collapsed={collapsed}
        onToggle={handleToggleSidebar}
      />

      <div className="admin-main">
        <AdminHeader />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
