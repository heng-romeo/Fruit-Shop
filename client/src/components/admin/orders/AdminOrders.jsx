import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiShoppingCart,
  FiClock,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiDollarSign,
  FiRefreshCw,
  FiSearch,
  FiEye,
  FiX,
  FiPrinter,
  FiUser,
  FiPhone,
  FiMail,
  FiMapPin,
  FiCreditCard,
  FiFileText,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import api from "../../../services/api";
import "./AdminOrders.css";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Shipping",
  "Delivered",
  "Cancelled",
];

const formatMoney = (value) =>
  `$${Number(value || 0).toFixed(2)}`;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusClass = (status) =>
  String(status || "Pending").toLowerCase();

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [paymentFilter, setPaymentFilter] = useState("All Payments");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [newStatus, setNewStatus] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const params = {
        page,
        limit: 10,
      };

      if (search.trim()) params.search = search.trim();

      if (statusFilter !== "All Status") {
        params.status = statusFilter;
      }

      if (paymentFilter !== "All Payments") {
        params.payment_method = paymentFilter;
      }

      const [ordersResponse, statsResponse] = await Promise.all([
        api.getOrders(params),
        api.getOrderStats(),
      ]);

      setOrders(ordersResponse.orders || []);
      setTotalPages(Math.max(1, Number(ordersResponse.total_pages || 1)));
      setStats(statsResponse.stats || {});
    } catch (err) {
      console.error("Failed to load orders:", err);
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, search, statusFilter, paymentFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePaymentFilter = (value) => {
    setPaymentFilter(value);
    setPage(1);
  };

  const openOrderDetails = async (order) => {
    try {
      setSelectedOrder(null);
      setDetailLoading(true);
      setStatusMessage("");

      const response = await api.getOrderById(order.id);

      const detail = response.order || response.data?.order || response;

      setSelectedOrder({
        ...detail,
        items:
          response.items ||
          detail.items ||
          response.order_items ||
          [],
        payments:
          response.payments ||
          detail.payments ||
          [],
      });

      setNewStatus(detail.status || order.status || "Pending");
    } catch (err) {
      console.error("Failed to load order details:", err);
      setError(err.message || "Unable to load order details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeOrderDetails = () => {
    setSelectedOrder(null);
    setStatusMessage("");
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;

    if (newStatus === selectedOrder.status) {
      setStatusMessage("Status has not changed.");
      return;
    }

    try {
      setUpdatingStatus(true);
      setStatusMessage("");

      await api.updateOrderStatus(selectedOrder.id, newStatus);

      setSelectedOrder((previous) => ({
        ...previous,
        status: newStatus,
      }));

      setStatusMessage("Order status updated successfully.");

      await loadOrders();
    } catch (err) {
      console.error("Failed to update order status:", err);
      setStatusMessage(err.message || "Failed to update order status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePrintInvoice = () => {
    if (!selectedOrder) return;

    window.print();
  };

  const orderItems = useMemo(
    () => selectedOrder?.items || [],
    [selectedOrder]
  );

  const payment = selectedOrder?.payments?.[0] || {};

  const totalOrders = Number(stats.total_orders || 0);
  const pendingOrders = Number(stats.pending_orders || 0);
  const preparingOrders = Number(
    stats.preparing_orders || 0
  );
  const deliveredOrders = Number(
    stats.delivered_orders || 0
  );
  const revenue = Number(stats.completed_revenue || 0);

  return (
    <div className="admin-orders">
      {/* PAGE HEADER */}
      <div className="orders-header">
        <div className="orders-title-group">
          <div className="orders-title-icon">
            <FiShoppingCart />
          </div>

          <div>
            <h1>Orders Management</h1>
            <p>Manage and track your FRUITZ customer orders.</p>
          </div>
        </div>

        <button
          type="button"
          className={`orders-refresh-btn ${refreshing ? "is-loading" : ""}`}
          onClick={handleRefresh}
          disabled={loading}
        >
          <FiRefreshCw />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="orders-stats">
        <div className="orders-stat-card green">
          <div className="orders-stat-icon">
            <FiShoppingCart />
          </div>
          <div>
            <span>Total Orders</span>
            <h2>{totalOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card orange">
          <div className="orders-stat-icon">
            <FiClock />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card purple">
          <div className="orders-stat-icon">
            <FiPackage />
          </div>
          <div>
            <span>Preparing</span>
            <h2>{preparingOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card blue">
          <div className="orders-stat-icon">
            <FiTruck />
          </div>
          <div>
            <span>Delivered</span>
            <h2>{deliveredOrders}</h2>
          </div>
        </div>

        <div className="orders-stat-card revenue">
          <div className="orders-stat-icon">
            <FiDollarSign />
          </div>
          <div>
            <span>Revenue</span>
            <h2>{formatMoney(revenue)}</h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="orders-toolbar">
        <div className="orders-search">
          <FiSearch />
          <input
            type="search"
            placeholder="Search order, customer, phone..."
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => handleStatusFilter(event.target.value)}
          aria-label="Filter by order status"
        >
          <option>All Status</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(event) => handlePaymentFilter(event.target.value)}
          aria-label="Filter by payment method"
        >
          <option>All Payments</option>
          <option value="ABA">ABA</option>
          <option value="ACLEDA">ACLEDA</option>
          <option value="Cash">Cash</option>
        </select>
      </div>

      {/* ORDERS TABLE */}
      <div className="orders-table-container">
        {loading ? (
          <div className="orders-message">
            <div className="orders-loader" />
            <p>Loading orders...</p>
          </div>
        ) : error ? (
          <div className="orders-message orders-error">
            <p>{error}</p>
            <button type="button" onClick={handleRefresh}>
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <div className="orders-empty-icon">
              <FiShoppingCart />
            </div>
            <h3>No Orders Found</h3>
            <p>Orders will appear here when customers place an order.</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="orders-order-number">
                      {order.order_number || `#${order.id}`}
                    </strong>
                  </td>

                  <td>
                    <strong>{order.customer_name || "Guest"}</strong>
                    <small>{order.customer_phone || "—"}</small>
                  </td>

                  <td>{formatDate(order.created_at)}</td>

                  <td>
                    {order.payment_method || "—"}
                  </td>

                  <td>
                    <strong className="orders-price">
                      {formatMoney(order.total)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`order-status ${getStatusClass(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="order-view-btn"
                      onClick={() => openOrderDetails(order)}
                    >
                      <FiEye />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      {!loading && orders.length > 0 && (
        <div className="orders-pagination">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1}
          >
            <FiChevronLeft />
            Previous
          </button>

          <span>
            Page <strong>{page}</strong> of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            disabled={page >= totalPages}
          >
            Next
            <FiChevronRight />
          </button>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {(selectedOrder || detailLoading) && (
        <div
          className="order-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeOrderDetails();
            }
          }}
        >
          <div
            className="order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            {detailLoading ? (
              <div className="orders-message">
                <div className="orders-loader" />
                <p>Loading order details...</p>
              </div>
            ) : (
              <>
                <div className="order-modal-header">
                  <div>
                    <h2 id="order-modal-title">Order Details</h2>
                    <p>
                      {selectedOrder.order_number || `#${selectedOrder.id}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="order-modal-close"
                    onClick={closeOrderDetails}
                    aria-label="Close order details"
                  >
                    <FiX />
                  </button>
                </div>

                <div className="order-detail-section">
                  <h3>
                    <FiUser />
                    Customer Information
                  </h3>

                  <div className="order-info-grid">
                    <p>
                      <strong>Name</strong>
                      <span>{selectedOrder.customer_name || "—"}</span>
                    </p>

                    <p>
                      <strong>Phone</strong>
                      <span>{selectedOrder.customer_phone || "—"}</span>
                    </p>

                    <p>
                      <strong>Email</strong>
                      <span>{selectedOrder.customer_email || "—"}</span>
                    </p>

                    <p>
                      <strong>Address</strong>
                      <span>{selectedOrder.delivery_address || "—"}</span>
                    </p>

                    <p>
                      <strong>Delivery</strong>
                      <span>{selectedOrder.delivery_method || "—"}</span>
                    </p>

                    <p>
                      <strong>Delivery Notes</strong>
                      <span>{selectedOrder.delivery_notes || "—"}</span>
                    </p>
                  </div>
                </div>

                <div className="order-detail-section">
                  <h3>
                    <FiPackage />
                    Order Items
                  </h3>

                  {orderItems.length === 0 ? (
                    <p className="orders-no-items">No order items found.</p>
                  ) : (
                    orderItems.map((item) => (
                      <div className="order-item-row" key={item.id}>
                        <div>
                          <strong>{item.product_name}</strong>
                          <small>
                            {item.quantity} × {formatMoney(item.product_price)}
                          </small>
                        </div>

                        <strong>
                          {formatMoney(item.line_total)}
                        </strong>
                      </div>
                    ))
                  )}
                </div>

                <div className="order-detail-section order-total-section">
                  <p>
                    <span>Subtotal</span>
                    <strong>{formatMoney(selectedOrder.subtotal)}</strong>
                  </p>

                  <p>
                    <span>Delivery Fee</span>
                    <strong>{formatMoney(selectedOrder.delivery_fee)}</strong>
                  </p>

                  <div className="order-grand-total">
                    <span>Total</span>
                    <strong>{formatMoney(selectedOrder.total)}</strong>
                  </div>
                </div>

                <div className="order-detail-section">
                  <h3>
                    <FiCreditCard />
                    Payment
                  </h3>

                  <p>
                    <strong>Method</strong>
                    <span>{selectedOrder.payment_method || "—"}</span>
                  </p>

                  <p>
                    <strong>Payment Status</strong>
                    <span>
                      {payment.payment_status || "Pending"}
                    </span>
                  </p>

                  {payment.transaction_reference && (
                    <p>
                      <strong>Transaction Reference</strong>
                      <span>{payment.transaction_reference}</span>
                    </p>
                  )}
                </div>

                <div className="order-status-control">
                  <label htmlFor="order-status-select">
                    Update Order Status
                  </label>

                  <select
                    id="order-status-select"
                    value={newStatus}
                    onChange={(event) => {
                      setNewStatus(event.target.value);
                      setStatusMessage("");
                    }}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {statusMessage && (
                    <small className="order-status-message">
                      {statusMessage}
                    </small>
                  )}
                </div>

                <div className="order-modal-footer">
                  <button
                    type="button"
                    className="order-print-btn"
                    onClick={handlePrintInvoice}
                  >
                    <FiPrinter />
                    Print Invoice
                  </button>

                  <button
                    type="button"
                    className="order-save-btn"
                    onClick={handleUpdateStatus}
                    disabled={
                      updatingStatus ||
                      newStatus === selectedOrder.status
                    }
                  >
                    <FiCheckCircle />
                    {updatingStatus ? "Saving..." : "Save Status"}
                  </button>

                  <button
                    type="button"
                    className="order-close-btn"
                    onClick={closeOrderDetails}
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PRINT INVOICE */}
      {selectedOrder && (
        <div className="invoice-print-area">
          <div className="invoice-print-header">
            <div>
              <h1>FRUITZ</h1>
              <p>Fresh Fruits • Online Store</p>
            </div>

            <div className="invoice-print-title">
              <h2>INVOICE</h2>
              <p>
                Order: {selectedOrder.order_number || `#${selectedOrder.id}`}
              </p>
              <p>Date: {formatDate(selectedOrder.created_at)}</p>
              <p>Status: {selectedOrder.status}</p>
            </div>
          </div>

          <div className="invoice-print-customer">
            <div>
              <h3>Bill To</h3>
              <p>{selectedOrder.customer_name || "Guest"}</p>
              <p>{selectedOrder.customer_phone || "—"}</p>
              <p>{selectedOrder.customer_email || "—"}</p>
              <p>{selectedOrder.delivery_address || "—"}</p>
            </div>

            <div>
              <h3>Payment & Delivery</h3>
              <p>Payment: {selectedOrder.payment_method || "—"}</p>
              <p>Delivery: {selectedOrder.delivery_method || "—"}</p>
              <p>
                Payment Status: {payment.payment_status || "Pending"}
              </p>
            </div>
          </div>

          <table className="invoice-print-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {orderItems.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.product_name}</td>
                  <td>{formatMoney(item.product_price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="invoice-print-total">
            <p>
              Subtotal
              <strong>{formatMoney(selectedOrder.subtotal)}</strong>
            </p>
            <p>
              Delivery Fee
              <strong>{formatMoney(selectedOrder.delivery_fee)}</strong>
            </p>
            <h3>
              Total
              <strong>{formatMoney(selectedOrder.total)}</strong>
            </h3>
          </div>

          <p className="invoice-print-thank-you">
            Thank you for shopping with FRUITZ!
          </p>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;