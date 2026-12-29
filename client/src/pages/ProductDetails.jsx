import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ShoppingCart,
  Minus,
  Plus,
  ArrowLeft,
  CheckCircle,
  Truck,
  ShieldCheck,
  Leaf,
  Heart,
  Check,
} from "lucide-react";

import products from "../data/products";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const product = products.find((item) => item.id === Number(id));

  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <section className="product-not-found">
        <h1>Product Not Found</h1>
        <p>Sorry, we couldn't find this product.</p>

        <Link to="/shop" className="back-shop-button">
          Back to Shop
        </Link>
      </section>
    );
  }

  const increaseQuantity = () => {
    setQuantity((current) => Math.min(current + 1, product.stock));
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const totalPrice = product.price * quantity;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  const relatedProducts = products
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="product-details-page">
      {/* Breadcrumb */}
      <div className="product-breadcrumb container">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      {/* Product Details */}
      <section className="product-details-section container">
        {/* Product Image */}
        <div className="product-gallery">
          <div className="product-main-image">
            <span className="product-badge">{product.badge}</span>

            <button
              type="button"
              className={`favorite-button ${favorite ? "active" : ""}`}
              onClick={() => setFavorite(!favorite)}
              aria-label="Toggle favorite"
            >
              <Heart size={21} fill={favorite ? "currentColor" : "none"} />
            </button>

            <div className="product-emoji">{product.emoji}</div>

            <span className="product-image-caption">Fresh & Organic</span>
          </div>
        </div>

        {/* Product Information */}
        <div className="product-information">
          <span className="product-category">{product.category}</span>

          <h1>{product.name}</h1>

          <div className="product-price-row">
            <strong>${product.price.toFixed(2)}</strong>

            {product.originalPrice > product.price && (
              <del>${product.originalPrice.toFixed(2)}</del>
            )}
          </div>

          <span className="product-unit">Price per {product.unit}</span>

          <p className="product-description">{product.description}</p>

          {/* Stock */}
          <div className="product-stock">
            <CheckCircle size={18} />

            <span>
              {product.stock > 0
                ? `${product.stock} items available`
                : "Out of stock"}
            </span>
          </div>

          {/* Quantity */}
          <div className="quantity-section">
            <span>Quantity</span>

            <div className="quantity-control">
              <button
                type="button"
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={17} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={increaseQuantity}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={17} />
              </button>
            </div>
          </div>

          {/* Total */}
          <div className="product-total">
            <span>Total Price</span>

            <strong>${totalPrice.toFixed(2)}</strong>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            className={`add-to-cart-button ${added ? "added" : ""}`}
            disabled={product.stock === 0}
            onClick={handleAddToCart}
          >
            {added ? (
              <>
                <Check size={20} />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart size={20} />
                Add to Cart
              </>
            )}
          </button>

          {/* Delivery Information */}
          <div className="product-benefits">
            <div>
              <Truck size={20} />
              <span>Fast Delivery</span>
            </div>

            <div>
              <ShieldCheck size={20} />
              <span>Safe & Quality</span>
            </div>

            <div>
              <Leaf size={20} />
              <span>100% Fresh</span>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="related-products-section container">
        <div className="related-products-heading">
          <div>
            <span>YOU MAY ALSO LIKE</span>
            <h2>Related Products</h2>
          </div>

          <Link to="/shop">
            View All <ArrowLeft size={17} />
          </Link>
        </div>

        <div className="related-products-grid">
          {relatedProducts.map((item) => (
            <Link
              to={`/product/${item.id}`}
              className="related-product-card"
              key={item.id}
            >
              <div className="related-product-image">{item.emoji}</div>

              <div className="related-product-info">
                <span>{item.category}</span>
                <h3>{item.name}</h3>

                <strong>${item.price.toFixed(2)}</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProductDetails;
