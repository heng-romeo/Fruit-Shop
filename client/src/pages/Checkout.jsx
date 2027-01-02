
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Mail,
  CreditCard,
  ShoppingBag,
  CheckCircle,
  Truck,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import api from "../services/api";
import "./Checkout.css";

const provinces = [
  "Phnom Penh",
  "Banteay Meanchey",
  "Battambang",
  "Kampong Cham",
  "Kampong Chhnang",
  "Kampong Speu",
  "Kampong Thom",
  "Kampot",
  "Kandal",
  "Kep",
  "Koh Kong",
  "Kratie",
  "Mondulkiri",
  "Oddar Meanchey",
  "Pailin",
  "Preah Sihanouk",
  "Preah Vihear",
  "Prey Veng",
  "Pursat",
  "Ratanakiri",
  "Siem Reap",
  "Stung Treng",
  "Svay Rieng",
  "Takeo",
  "Tboung Khmum",
];

const getDeliveryMethod = (city) => {
  if (city === "Phnom Penh") {
    return "NICE Delivery";
  }

  return "";
};

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    address: "",
    notes: "",
    deliveryMethod: "",
    paymentMethod: "Cash on Delivery",
  });

  const [orderPlaced, setOrderPlaced] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

const handleCopyOrderNumber = async () => {
  try {
    await navigator.clipboard.writeText(orderPlaced.order_number);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  } catch (error) {
    console.error("Copy Order Number Error:", error);
  }
};

  // Delivery fee is currently zero
  const deliveryFee = 0;
  const grandTotal = cartTotal + deliveryFee;

  const formatPrice = (price) =>
    `$${Number(price || 0).toFixed(2)}`;

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "city"
        ? { deliveryMethod: getDeliveryMethod(value) }
        : {}),
    }));

    if (error) {
      setError("");
    }
  };

  // Submit order to backend
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!formData.deliveryMethod) {
      setError("Please select a delivery service.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const orderData = {
        customer_name: formData.fullName.trim(),
        customer_phone: formData.phone.trim(),
        customer_email: formData.email.trim(),
        province: formData.city,
        delivery_address: formData.address.trim(),
        delivery_notes: formData.notes.trim(),
        delivery_method: formData.deliveryMethod,
        payment_method: formData.paymentMethod,

        // Only send product ID and quantity.
        // Backend calculates prices using PostgreSQL.
        items: cartItems.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await api.createOrder(orderData);

      if (!response.success || !response.order) {
        throw new Error("Unable to confirm your order.");
      }

      // Save order confirmation before clearing cart
      setOrderPlaced(response.order);

      // Clear cart only after successful database save
      clearCart();

    } catch (err) {
      console.error("Checkout Error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Order success page
  // Keep this before the empty-cart check because successful orders clear the cart.
if (orderPlaced) {
  return (
    <section className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-success">

          <div className="checkout-success-icon">
            <CheckCircle size={55} />
          </div>

          <span className="checkout-eyebrow">
            FRUITZ ORDER
          </span>

          <h1>Thank You!</h1>

          <p>
            Your order has been placed successfully.
            We have received your order information.
          </p>

          <div className="success-order-details">

            <div className="success-order-row success-order-number">
              <span>Order Number</span>

              <div className="success-order-value">
                <strong>{orderPlaced.order_number}</strong>

                <button
                  type="button"
                  className="success-copy-btn"
                  onClick={handleCopyOrderNumber}
                  title="Copy order number"
                >
                  {copied ? (
                    <Check size={17} />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>
            </div>

            <div className="success-order-row">
              <span>Order Total</span>

              <strong>
                {formatPrice(orderPlaced.total)}
              </strong>
            </div>

            <div className="success-order-row">
              <span>Order Status</span>

              <strong
                className={`success-status ${
                  orderPlaced.status?.toLowerCase()
                }`}
              >
                {orderPlaced.status}
              </strong>
            </div>

          </div>

          <Link to="/shop" className="checkout-back-shop">
            Continue Shopping
            <ArrowRight size={18} />
          </Link>

        </div>
      </div>
    </section>
  );
}

  // Empty cart page
  if (cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty">
            <ShoppingBag size={55} />

            <h1>Your Cart is Empty</h1>

            <p>
              Add some fresh fruits before proceeding to checkout.
            </p>

            <Link to="/shop" className="checkout-back-shop">
              Start Shopping
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-container">

        <div className="checkout-heading">
          <span className="checkout-eyebrow">
            ALMOST THERE
          </span>

          <h1>Checkout</h1>

          <p>
            Complete your information to place your order.
          </p>
        </div>

        <Link to="/cart" className="checkout-back-link">
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <form onSubmit={handleSubmit}>
          <div className="checkout-layout">

            {/* LEFT: CUSTOMER AND DELIVERY FORM */}
            <div className="checkout-form-column">

              {/* CUSTOMER INFORMATION */}
              <div className="checkout-card">
                <div className="checkout-section-heading">
                  <div className="checkout-heading-icon">
                    <User size={20} />
                  </div>

                  <div>
                    <h2>Customer Information</h2>
                    <p>Enter your contact details.</p>
                  </div>
                </div>

                <div className="checkout-form-grid">

                  <div className="checkout-field full-width">
                    <label htmlFor="fullName">
                      Full Name *
                    </label>

                    <div className="checkout-input-wrapper">
                      <User size={18} />

                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="phone">
                      Phone Number *
                    </label>

                    <div className="checkout-input-wrapper">
                      <Phone size={18} />

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="012 345 678"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <div className="checkout-input-wrapper">
                      <Mail size={18} />

                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="example@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={loading}
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* DELIVERY INFORMATION */}
              <div className="checkout-card">
                <div className="checkout-section-heading">
                  <div className="checkout-heading-icon">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <h2>Delivery Information</h2>
                    <p>Where should we deliver your fruits?</p>
                  </div>
                </div>

                <div className="checkout-form-grid">

                  {/* PROVINCE */}
                  <div className="checkout-field full-width">
                    <label htmlFor="city">
                      City / Province *
                    </label>

                    <select
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="">
                        Select your city / province
                      </option>

                      {provinces.map((province) => (
                        <option key={province} value={province}>
                          {province}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* DELIVERY SERVICE */}
                  <div className="checkout-field full-width">
                    <label>Delivery Service *</label>

                    {!formData.city ? (
                      <div className="delivery-hint">
                        Please select your city / province first.
                      </div>
                    ) : formData.city === "Phnom Penh" ? (
                      <div className="delivery-service-selected">
                        <div className="delivery-service-icon">
                          <Truck size={22} />
                        </div>

                        <div className="delivery-service-info">
                          <strong>NICE Delivery</strong>
                          <span>
                            Local delivery in Phnom Penh
                          </span>
                        </div>

                        <CheckCircle
                          size={21}
                          className="delivery-selected-check"
                        />
                      </div>
                    ) : (
                      <div className="delivery-service-options">

                        <label
                          className={`delivery-service-option ${
                            formData.deliveryMethod === "VET Express"
                              ? "selected"
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value="VET Express"
                            checked={
                              formData.deliveryMethod === "VET Express"
                            }
                            onChange={handleChange}
                            required
                            disabled={loading}
                          />

                          <Truck size={22} />
                          <strong>VET Express</strong>
                          <span className="delivery-radio" />
                        </label>

                        <label
                          className={`delivery-service-option ${
                            formData.deliveryMethod === "J&T Express"
                              ? "selected"
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value="J&T Express"
                            checked={
                              formData.deliveryMethod === "J&T Express"
                            }
                            onChange={handleChange}
                            required
                            disabled={loading}
                          />

                          <Truck size={22} />
                          <strong>J&T Express</strong>
                          <span className="delivery-radio" />
                        </label>

                      </div>
                    )}
                  </div>

                  {/* ADDRESS */}
                  <div className="checkout-field full-width">
                    <label htmlFor="address">
                      Full Delivery Address *
                    </label>

                    <textarea
                      id="address"
                      name="address"
                      rows="3"
                      placeholder="House number, street, village, district..."
                      value={formData.address}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>

                  {/* NOTES */}
                  <div className="checkout-field full-width">
                    <label htmlFor="notes">
                      Delivery Notes (Optional)
                    </label>

                    <textarea
                      id="notes"
                      name="notes"
                      rows="2"
                      placeholder="Any special delivery instructions?"
                      value={formData.notes}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                </div>
              </div>

              {/* PAYMENT METHOD */}
              <div className="checkout-card">
                <div className="checkout-section-heading">
                  <div className="checkout-heading-icon">
                    <CreditCard size={20} />
                  </div>

                  <div>
                    <h2>Payment Method</h2>
                    <p>Choose how you want to pay.</p>
                  </div>
                </div>

                <div className="payment-options">

                  <label
                    className={`payment-option ${
                      formData.paymentMethod === "Cash on Delivery"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Cash on Delivery"
                      checked={
                        formData.paymentMethod === "Cash on Delivery"
                      }
                      onChange={handleChange}
                      disabled={loading}
                    />

                    <div className="payment-option-icon">
                      <Truck size={22} />
                    </div>

                    <div className="payment-option-info">
                      <strong>Cash on Delivery</strong>
                      <span>Pay when your order arrives.</span>
                    </div>

                    <span className="payment-radio" />
                  </label>

                  <label
                    className={`payment-option ${
                      formData.paymentMethod === "ABA KHQR"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="ABA KHQR"
                      checked={
                        formData.paymentMethod === "ABA KHQR"
                      }
                      onChange={handleChange}
                      disabled={loading}
                    />

                    <div className="payment-option-icon payment-aba">
                      ABA
                    </div>

                    <div className="payment-option-info">
                      <strong>ABA KHQR</strong>
                      <span>Pay using ABA Mobile.</span>
                    </div>

                    <span className="payment-radio" />
                  </label>

                  <label
                    className={`payment-option ${
                      formData.paymentMethod === "ACLEDA KHQR"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="ACLEDA KHQR"
                      checked={
                        formData.paymentMethod === "ACLEDA KHQR"
                      }
                      onChange={handleChange}
                      disabled={loading}
                    />

                    <div className="payment-option-icon payment-acleda">
                      A
                    </div>

                    <div className="payment-option-info">
                      <strong>ACLEDA KHQR</strong>
                      <span>Pay using ACLEDA Mobile.</span>
                    </div>

                    <span className="payment-radio" />
                  </label>

                </div>
              </div>

            </div>

            {/* RIGHT: ORDER SUMMARY */}
            <aside className="checkout-summary-wrapper">
              <div className="checkout-summary">

                <h2>Your Order</h2>

                <div className="checkout-summary-products">
                  {cartItems.map((item) => (
                    <div
                      className="checkout-summary-product"
                      key={item.id}
                    >
                      <div className="checkout-summary-image">
                        {(item.image ||
                          item.image_url ||
                          item.imageUrl) && (
                          <img
                            src={
                              item.image ||
                              item.image_url ||
                              item.imageUrl
                            }
                            alt={item.name}
                          />
                        )}

                        <span className="checkout-product-quantity">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="checkout-summary-product-info">
                        <strong>{item.name}</strong>
                        <span>{item.unit || "1 item"}</span>
                      </div>

                      <strong className="checkout-summary-product-price">
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="checkout-summary-line">
                  <span>Subtotal ({totalItems} items)</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>

                <div className="checkout-summary-line">
                  <span>Delivery Service</span>
                  <strong className="checkout-delivery-name">
                    {formData.deliveryMethod || "Not selected"}
                  </strong>
                </div>

                <div className="checkout-summary-line">
                  <span>Delivery Fee</span>
                  <strong className="checkout-free">
                    {deliveryFee === 0
                      ? "To be confirmed"
                      : formatPrice(deliveryFee)}
                  </strong>
                </div>

                <div className="checkout-summary-divider" />

                <div className="checkout-summary-total">
                  <span>Subtotal</span>
                  <strong>{formatPrice(grandTotal)}</strong>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div
                    role="alert"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      padding: "12px",
                      marginTop: "15px",
                      borderRadius: "8px",
                      background: "#fee2e2",
                      color: "#b91c1c",
                      fontSize: "13px",
                    }}
                  >
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="place-order-btn"
                  disabled={!formData.deliveryMethod || loading}
                >
                  {loading ? (
                    "Processing Order..."
                  ) : (
                    <>
                      Place Order
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>

                <p className="checkout-terms">
                  By placing your order, you agree to our
                  <Link to="/contact">
                    {" "}customer service terms
                  </Link>.
                </p>

              </div>
            </aside>

          </div>
        </form>

      </div>
    </section>
  );
}

export default Checkout;
