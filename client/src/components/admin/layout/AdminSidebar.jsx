
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  CreditCard,
  Images,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Leaf,
} from "lucide-react";

import "./AdminSidebar.css";

const menuItems = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Categories", path: "/admin/categories", icon: Tags },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Payments", path: "/admin/payments", icon: CreditCard },
  { name: "Media Library", path: "/admin/media", icon: Images },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

function AdminSidebar({ collapsed, onToggle }) {
  return (
    <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="admin-sidebar-top">
        <div className="admin-brand">
          <Leaf className="admin-brand-icon" />

          {!collapsed && (
            <div className="admin-brand-text">
              <h2>FRUITZ</h2>
              <span>Admin Panel</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="admin-sidebar-toggle"
          onClick={onToggle}
          title={collapsed ? "Open Sidebar" : "Close Sidebar"}
          aria-label={collapsed ? "Open Sidebar" : "Close Sidebar"}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
      </div>

      <nav className="admin-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (


<NavLink
  key={item.name}
  to={item.path}
  end={item.end}
  title={collapsed ? item.name : undefined}
  className={({ isActive }) =>
    `admin-nav-link ${isActive ? "active" : ""}`
  }
>
  <Icon className="admin-nav-icon" />
  {!collapsed && <span>{item.name}</span>}
</NavLink>


          );
        })}
      </nav>

      {!collapsed && (
        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" />
          <span>FRUITZ Admin</span>
        </div>
      )}
    </aside>
  );
}

export default AdminSidebar;
