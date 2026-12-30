
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Leaf,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  const formatPrice = (price) => `$${Number(price || 0).toFixed(2)}`;

  const totalItems = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  if (cartItems.length === 0) {
    return (
      <section className="cart-page">
        <div className="cart-container">
          <div className="cart-empty">
            <div className="empty-cart-icon">
              <ShoppingBag size={48} />
            </div>

            <span className="cart-eyebrow">YOUR SHOPPING BAG</span>
            <h1>Your Cart is Empty</h1>
            <p>
              Looks like you haven't added any fresh fruits to your cart yet.
            </p>

            <Link to="/shop" className="cart-primary-btn">
              <ShoppingCart size={19} />
              Start Shopping
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-container">

        {/* PAGE HEADING */}
        <div className="cart-heading">
          <div>
            <span className="cart-eyebrow">YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>
              You have <strong>{totalItems} items</strong> in your cart.
            </p>
          </div>

          <Link to="/shop" className="cart-back-link">
            Continue Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* MAIN LAYOUT */}
        <div className="cart-layout">

          {/* LEFT: PRODUCTS */}
          <div className="cart-products">

            <div className="cart-products-heading">
              <div>
                <h2>Your Items</h2>
                <span>{cartItems.length} different products</span>
              </div>

              <ShoppingBag size={22} />
            </div>

            <div className="cart-items-list">
              {cartItems.map((item) => {
                const stock = Number(item.stock ?? 999);
                const quantity = Number(item.quantity || 1);
                const image = item.image_url || item.image;

                return (
                  <article className="cart-item" key={item.id}>

                    {/* PRODUCT IMAGE */}
                    <div className="cart-product-image">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name}
                          loading="lazy"
                        />
                      ) : (
                        <ShoppingBag size={28} />
                      )}
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="cart-product-details">
                      <span className="cart-product-category">
                        {item.category || "Fresh Fruits"}
                      </span>

                      <Link to={`/product/${item.id}`}>
                        <h3>{item.name}</h3>
                      </Link>

                      <span className="cart-product-unit">
                        {item.unit || "kg"}
                      </span>

                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>

                    {/* PRICE + QUANTITY */}
                    <div className="cart-item-actions">

                      <div className="cart-item-total">
                        {formatPrice(Number(item.price) * quantity)}
                      </div>

                      <div
                        className="cart-quantity"
                        aria-label={`Quantity for ${item.name}`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, quantity - 1)
                          }
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={18} />
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, quantity + 1)
                          }
                          disabled={quantity >= stock}
                          aria-label="Increase quantity"
                        >
                          <Plus size={18} />
                        </button>
                      </div>

                    </div>
                  </article>
                );
              })}
            </div>

            {/* DELIVERY BENEFITS */}
            <div className="cart-benefits">
              <div className="cart-benefit">
                <Truck size={25} />
                <div>
                  <strong>Fast Delivery</strong>
                  <span>Within 1–2 days</span>
                </div>
              </div>

              <div className="cart-benefit">
                <ShieldCheck size={25} />
                <div>
                  <strong>Safe & Quality</strong>
                  <span>100% Guaranteed</span>
                </div>
              </div>

              <div className="cart-benefit">
                <Leaf size={25} />
                <div>
                  <strong>100% Fresh</strong>
                  <span>From trusted farms</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: STICKY ORDER SUMMARY */}
          <aside className="cart-summary-wrapper">
            <div className="cart-summary">

              <div className="cart-summary-heading">
                <div>
                  <span>YOUR ORDER</span>
                  <h2>Order Summary</h2>
                </div>

                <div className="cart-summary-icon">
                  <ShoppingBag size={22} />
                </div>
              </div>

              <div className="summary-row">
                <span>Subtotal ({totalItems} items)</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <strong className="free-shipping">Free</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>

              <Link to="/checkout" className="checkout-btn">
                Proceed to Checkout
                <ArrowRight size={19} />
              </Link>

              <div className="cart-secure-note">
                <ShieldCheck size={16} />
                Secure and easy checkout
              </div>

              <div className="cart-summary-bottom">
                <Leaf size={17} />
                Fresh fruits, delivered with care.
              </div>

            </div>
          </aside>

        </div>
      </div>
    </section>
  );
}

export default Cart;
