
import { useEffect, useState } from "react";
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

import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

const API_URL = "http://localhost:5001/api/products";

function normalizeProduct(item) {
  return {
    ...item,
    id: Number(item.id),
    price: Number(item.price),
    originalPrice: Number(
      item.original_price ?? item.originalPrice ?? 0
    ),
    imageUrl: item.image_url || item.imageUrl || "",
    stock: Number(item.stock || 0),
    unit: item.unit || "kg",
  };
}

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to load products.");
        }

        const data = await response.json();
        const items = (data.products || []).map(normalizeProduct);

        setProducts(items);

        const selectedProduct = items.find(
          (item) => item.id === Number(id)
        );

        if (!selectedProduct) {
          setProduct(null);
          setError("Product not found.");
          return;
        }

        setProduct(selectedProduct);
      } catch (err) {
        setError(err.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [id]);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    setFavorite(false);
  }, [id]);

  const increaseQuantity = () => {
    setQuantity((current) =>
      Math.min(current + 1, product.stock)
    );
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    addToCart(product, quantity);
    setAdded(true);

    window.setTimeout(() => setAdded(false), 1500);
  };

  if (loading) {
    return (
      <div className="product-details-loading">
        <div className="product-loader" />
        <p>Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <section className="product-not-found">
        <h1>Product Not Found</h1>
        <p>{error || "Sorry, we couldn't find this product."}</p>

        <Link to="/shop" className="back-shop-button">
          Back to Shop
        </Link>
      </section>
    );
  }

  const totalPrice = product.price * quantity;

  const discount =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100
        )
      : 0;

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

      {/* Main Product Section */}
      <section className="product-details-section container">

        {/* Product Gallery */}
        <div className="product-gallery">
          <div className="product-main-image">

            {product.badge && (
              <span className="product-badge">
                {product.badge}
              </span>
            )}

            <button
              type="button"
              className={`favorite-button ${
                favorite ? "active" : ""
              }`}
              onClick={() => setFavorite((current) => !current)}
              aria-label="Toggle favorite"
            >
              <Heart
                size={23}
                fill={favorite ? "currentColor" : "none"}
              />
            </button>

            <div className="product-image-wrapper">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="product-main-photo"
                />
              ) : (
                <div className="product-main-emoji">
                  {product.emoji || "🍎"}
                </div>
              )}
            </div>

            <div className="product-image-caption">
              <Leaf size={19} />
              <span>Fresh & Organic</span>
            </div>

          </div>
        </div>

        {/* Product Information */}
        <div className="product-information">

          <span className="product-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          {/* Price */}
          <div className="product-price-row">
            <strong>${product.price.toFixed(2)}</strong>

            {product.originalPrice > product.price && (
              <>
                <del>
                  ${product.originalPrice.toFixed(2)}
                </del>

                <span className="product-discount">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          <span className="product-unit">
            Price per {product.unit}
          </span>

          <p className="product-description">
            {product.description ||
              `Enjoy our fresh and delicious ${product.name}. Carefully selected for excellent quality and taste.`}
          </p>

          {/* Stock */}
          <div
            className={`product-stock ${
              product.stock <= 0 ? "out-of-stock" : ""
            }`}
          >
            <CheckCircle size={21} />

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
                <Minus size={18} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={increaseQuantity}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Total Price */}
          <div className="product-total">
            <span>Total Price</span>
            <strong>${totalPrice.toFixed(2)}</strong>
          </div>

          {/* Add To Cart */}
          <button
            type="button"
            className={`add-to-cart-button ${
              added ? "added" : ""
            }`}
            disabled={product.stock <= 0}
            onClick={handleAddToCart}
          >
            {added ? (
              <>
                <Check size={21} />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart size={21} />
                Add to Cart
              </>
            )}
          </button>

          {/* Benefits */}
          <div className="product-benefits">

            <div className="benefit-item">
              <Truck size={27} />

              <div>
                <strong>Fast Delivery</strong>
                <span>Within 1–2 days</span>
              </div>
            </div>

            <div className="benefit-item">
              <ShieldCheck size={27} />

              <div>
                <strong>Safe & Quality</strong>
                <span>100% Guaranteed</span>
              </div>
            </div>

            <div className="benefit-item">
              <Leaf size={27} />

              <div>
                <strong>100% Fresh</strong>
                <span>From trusted farms</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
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
                <div className="related-product-image">

                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                    />
                  ) : (
                    <span>{item.emoji || "🍎"}</span>
                  )}

                  {item.badge && (
                    <span className="related-product-badge">
                      {item.badge}
                    </span>
                  )}

                </div>

                <div className="related-product-info">
                  <h3>{item.name}</h3>

                  <div className="related-product-price">
                    <strong>
                      ${item.price.toFixed(2)}
                    </strong>

                    {item.originalPrice > item.price && (
                      <del>
                        ${item.originalPrice.toFixed(2)}
                      </del>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetails;
