
import {
  Wallet,
  ShoppingBag,
  Package,
  Users,
  CalendarDays,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

import "./AdminDashboard.css";

const stats = [
  {
    title: "Total Revenue",
    value: "$12,450",
    change: "+12.5%",
    icon: Wallet,
    description: "from last month",
    color: "green",
  },
  {
    title: "Total Orders",
    value: "1,245",
    change: "+8.2%",
    icon: ShoppingBag,
    description: "from last month",
    color: "blue",
  },
  {
    title: "Total Products",
    value: "86",
    change: "+4.5%",
    icon: Package,
    description: "from last month",
    color: "orange",
  },
  {
    title: "Total Customers",
    value: "856",
    change: "+10.3%",
    icon: Users,
    description: "from last month",
    color: "purple",
  },
];

function AdminDashboard() {
  return (
    <div className="admin-dashboard">

      {/* Dashboard Welcome */}
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <button type="button" className="dashboard-date-btn">
          <CalendarDays size={18} />
          <span>This Month</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className={`dashboard-stat-card ${stat.color}`}
              key={stat.title}
            >
              <div className="dashboard-stat-top">
                <span className="dashboard-stat-title">
                  {stat.title}
                </span>

                <div className="dashboard-stat-icon">
                  <Icon size={23} strokeWidth={2} />
                </div>
              </div>

              <h2>{stat.value}</h2>

              <div className="dashboard-stat-bottom">
                <span className="dashboard-stat-change">
                  <TrendingUp size={14} />
                  {stat.change}
                </span>

                <span className="dashboard-stat-description">
                  {stat.description}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Overview */}
      <div className="dashboard-placeholder">
        <div className="dashboard-placeholder-header">
          <div>
            <h3>Sales Overview</h3>
            <p>Monitor your store's sales performance.</p>
          </div>

          <div className="dashboard-placeholder-icon">
            <ArrowUpRight size={21} />
          </div>
        </div>

        <div className="dashboard-empty-state">
          <div className="dashboard-empty-icon">
            <TrendingUp size={30} />
          </div>

          <h4>Sales analytics coming soon</h4>
          <p>
            Your sales performance and revenue analytics will appear here.
          </p>
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
