import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  const formatPrice = (price) => `$${Number(price).toFixed(2)}`;

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  if (cartItems.length === 0) {
    return (
      <section className="cart-page">
        <div className="cart-container">
          <div className="cart-empty">
            <div className="empty-cart-icon">
              <ShoppingBag size={55} />
            </div>

            <h1>Your Cart is Empty</h1>
            <p>
              Looks like you haven't added any fresh fruits to your cart yet.
            </p>

            <Link to="/shop" className="continue-shopping-btn">
              <ShoppingCart size={19} />
              Start Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-container">
        <div className="cart-heading">
          <div>
            <span className="cart-subtitle">YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>You have {totalItems} items in your cart.</p>
          </div>

          <Link to="/shop" className="back-to-shop">
            Continue Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="cart-layout">
          {/* LEFT: CART PRODUCTS */}
          <div className="cart-products">
            <div className="cart-table-header">
              <span>PRODUCT</span>
              <span>PRICE</span>
              <span>QUANTITY</span>
              <span>TOTAL</span>
            </div>

            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-product-info">
                  <div className="cart-product-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span>{item.emoji}</span>
                    )}
                  </div>

                  <div className="cart-product-details">
                    <span className="cart-product-category">
                      {item.category}
                    </span>

                    <Link to={`/product/${item.id}`}>
                      <h3>{item.name}</h3>
                    </Link>

                    <span className="cart-product-unit">
                      {item.unit || "1 item"}
                    </span>

                    <button
                      type="button"
                      className="cart-remove-mobile"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="cart-price">{formatPrice(item.price)}</div>

                <div className="cart-quantity">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <div className="cart-item-total">
                  {formatPrice(item.price * item.quantity)}
                </div>

                <button
                  type="button"
                  className="cart-remove-desktop"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* RIGHT: STICKY ORDER SUMMARY */}
          <aside className="cart-summary-wrapper">
            <div className="cart-summary">
              <h2>Order Summary</h2>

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
                <ShoppingBag size={16} />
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
