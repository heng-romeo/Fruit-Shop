import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Leaf,
  ShoppingBasket,
  Star,
} from "lucide-react";

import heroImage from "../assets/images/fruitz-hero.png";
import "./Home.css";

const API_URL = "http://localhost:5000/api/products";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

        setProducts(data.products.slice(0, 4));
      } catch (err) {
        console.error("Fetch Products Error:", err);
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const formatPrice = (price) => {
    return `$${Number(price).toFixed(2)}`;
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <img
          src={heroImage}
          alt="Fresh fruit collection"
          className="hero-image"
        />

        <div className="hero-overlay">
          <div className="container hero-content">
            <span className="hero-badge">
              <Leaf size={16} />
              Fresh & Organic
            </span>

            <h1>
              Fresh Fruits
              <br />
              for a <span>Healthier Life</span>
            </h1>

            <p>
              Discover a wide variety of fresh, high-quality fruits delivered to
              your home, fresh from nature.
            </p>

            <Link to="/shop" className="hero-button">
              Shop Now <ArrowRight size={19} />
            </Link>

            <div className="hero-benefits">
              <div>
                <Leaf />
                <span>100% Fresh</span>
              </div>

              <div>
                <Truck />
                <span>Fast Delivery</span>
              </div>

              <div>
                <ShieldCheck />
                <span>Safe & Quality</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">EXPLORE</span>
              <h2>Shop by Category</h2>
              <p>Find your favorite fresh fruits.</p>
            </div>

            <Link to="/shop" className="text-link">
              View All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="category-grid">
            <Link to="/shop" className="category-card">
              <span>🍎</span>
              <h3>Fresh Fruits</h3>
              <p>Explore fruits</p>
            </Link>

            <Link to="/shop" className="category-card">
              <span>🥑</span>
              <h3>Organic Fruits</h3>
              <p>Natural choices</p>
            </Link>

            <Link to="/shop" className="category-card">
              <span>🍊</span>
              <h3>Citrus Fruits</h3>
              <p>Fresh and juicy</p>
            </Link>

            <Link to="/shop" className="category-card">
              <span>🍓</span>
              <h3>Berries</h3>
              <p>Sweet and healthy</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section products-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">OUR PRODUCTS</span>
              <h2>Featured Products</h2>
              <p>Fresh picks, selected for you.</p>
            </div>

            <Link to="/shop" className="text-link">
              Shop All <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <p className="products-message">Loading products...</p>
          ) : error ? (
            <p className="products-message">{error}</p>
          ) : products.length === 0 ? (
            <p className="products-message">No products available.</p>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <Link to={`/product/${product.id}`}>
                    <div className="product-image-wrapper">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="product-image"
                        />
                      ) : (
                        <div className="product-image product-emoji">
                          {product.emoji || "🍎"}
                        </div>
                      )}

                      {product.badge && (
                        <span className="product-tag">{product.badge}</span>
                      )}
                    </div>
                  </Link>

                  <div className="product-info">
                    <span className="product-category">{product.category}</span>

                    <h3>{product.name}</h3>

                    <div className="product-bottom">
                      <strong>{formatPrice(product.price)}</strong>

                      <Link
                        to={`/product/${product.id}`}
                        className="product-add"
                        aria-label={`View ${product.name}`}
                      >
                        <ShoppingBasket size={18} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section why-section">
        <div className="container">
          <div className="why-heading">
            <span className="section-label">WHY FRUITZ</span>
            <h2>Freshness You Can Trust</h2>
            <p>We bring nature's goodness straight to your home.</p>
          </div>

          <div className="why-grid">
            <div className="why-card">
              <Leaf />
              <h3>100% Fresh</h3>
              <p>Carefully selected fresh fruits every day.</p>
            </div>

            <div className="why-card">
              <Truck />
              <h3>Fast Delivery</h3>
              <p>Convenient delivery right to your doorstep.</p>
            </div>

            <div className="why-card">
              <ShieldCheck />
              <h3>Quality Guarantee</h3>
              <p>Quality products you can trust and enjoy.</p>
            </div>

            <div className="why-card">
              <Star />
              <h3>Best Selection</h3>
              <p>A wide variety of fruits for everyone.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
