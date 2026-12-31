
import {
  Search,
  Bell,
  Maximize,
  ChevronDown,
  Leaf,
} from "lucide-react";

import "./AdminHeader.css";

function AdminHeader() {
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  return (
    <header className="admin-header">
      <div className="admin-header-search">
        <Search size={19} />
        <input type="text" placeholder="Search here..." />
      </div>

      <div className="admin-header-actions">
        <button
          type="button"
          className="admin-header-icon-btn"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="admin-notification-dot"></span>
        </button>

        <button
          type="button"
          className="admin-header-icon-btn"
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
        >
          <Maximize size={19} />
        </button>

        <button type="button" className="admin-store-profile">
          <span className="admin-store-logo">
            <Leaf size={20} />
          </span>

          <span>FRUITZ Store</span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
