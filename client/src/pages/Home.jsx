import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Leaf,
  ShoppingBasket,
  Heart,
  Plus,
  Minus,
  Star,
} from "lucide-react";

import api from "../services/api";
import { useCart } from "../context/CartContext";
import heroImage from "../assets/images/fruitz-hero.png";
import "./Home.css";

function Home() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [quantities, setQuantities] = useState({});
  const [favorites, setFavorites] = useState([]);

  const categoryTrackRef = useRef(null);
  const categoryPauseTimer = useRef(null);
  const isManuallyScrolling = useRef(false);

  const [isCategoryHovered, setIsCategoryHovered] = useState(false);

  const { addToCart } = useCart();

  // =====================================
  // CATEGORY CAROUSEL OPTIONS
  // =====================================

  const CATEGORY_AUTOPLAY = true;
  const CATEGORY_SPEED = 35; // Pixels per second
  const CATEGORY_PAUSE_ON_HOVER = true;

  // =====================================
  // FETCH PRODUCTS
  // =====================================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.getProducts();

        const all = data.products || [];

        setAllProducts(all);
        setProducts(all.slice(0, 4));
        
      } catch (err) {
        console.error("Fetch Products Error:", err);
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // =====================================
  // FETCH CATEGORIES
  // =====================================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);
        setCategoryError("");

        const data = await api.getCategories();

        setCategories(data.categories || []);
      } catch (err) {
        console.error("Fetch Categories Error:", err);
        setCategoryError("Unable to load categories.");
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // =====================================
  // RESET CATEGORY SCROLL POSITION
  // =====================================

  useEffect(() => {
    if (categories.length > 0 && categoryTrackRef.current) {
      categoryTrackRef.current.scrollLeft = 0;
    }
  }, [categories]);

  // =====================================
  // SMOOTH CONTINUOUS AUTO SCROLL
  // =====================================

  useEffect(() => {
    const track = categoryTrackRef.current;

    if (
      !CATEGORY_AUTOPLAY ||
      !track ||
      categories.length <= 5
    ) {
      return;
    }

    let animationId;
    let previousTime = 0;

    const animate = (time) => {
      if (!previousTime) {
        previousTime = time;
      }

      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const shouldPause =
        (CATEGORY_PAUSE_ON_HOVER && isCategoryHovered) ||
        isManuallyScrolling.current;

      if (!shouldPause) {
        const loopWidth = track.scrollWidth / 2;

        track.scrollLeft += CATEGORY_SPEED * delta;

        if (loopWidth > 0 && track.scrollLeft >= loopWidth) {
          track.scrollLeft -= loopWidth;
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [categories, isCategoryHovered]);

  // =====================================
  // MANUAL CATEGORY SCROLL
  // =====================================

  const scrollCategories = (direction) => {
    const track = categoryTrackRef.current;

    if (!track) return;

    isManuallyScrolling.current = true;

    if (categoryPauseTimer.current) {
      clearTimeout(categoryPauseTimer.current);
    }

    const firstCard = track.querySelector(".category-card");

    if (!firstCard) return;

    const styles = window.getComputedStyle(track);

    const gap =
      parseFloat(styles.columnGap || styles.gap) || 16;

    const distance =
      firstCard.getBoundingClientRect().width + gap;

    track.scrollBy({
      left: direction * distance,
      behavior: "smooth",
    });

    categoryPauseTimer.current = setTimeout(() => {
      isManuallyScrolling.current = false;
    }, 1200);
  };

  // =====================================
  // CLEANUP TIMER
  // =====================================

  useEffect(() => {
    return () => {
      if (categoryPauseTimer.current) {
        clearTimeout(categoryPauseTimer.current);
      }
    };
  }, []);

  // =====================================
  // FORMAT PRICE
  // =====================================

  const formatPrice = (price) => {
    return `$${Number(price).toFixed(2)}`;
  };

  // =====================================
  // GET PRODUCT QUANTITY
  // =====================================

  const getQuantity = (product) => {
    return quantities[product.id] || 1;
  };

  // =====================================
  // UPDATE PRODUCT QUANTITY
  // =====================================

  const updateProductQuantity = (product, amount) => {
    const stock = Number(product.stock) || 0;

    setQuantities((current) => {
      const nextQuantity = Math.max(
        1,
        Math.min(
          (current[product.id] || 1) + amount,
          stock || 1
        )
      );

      return {
        ...current,
        [product.id]: nextQuantity,
      };
    });
  };

  // =====================================
  // TOGGLE FAVORITE
  // =====================================

  const toggleFavorite = (productId) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  // =====================================
  // ADD TO CART
  // =====================================

  const handleAddToCart = (product) => {
    const quantity = getQuantity(product);

    if (Number(product.stock) <= 0) return;

    addToCart(product, quantity);
  };

  // =====================================
  // CATEGORY PRODUCT COUNT
  // =====================================

const getCategoryCount = (category) => {
  return allProducts.filter((product) => {
    const productName = product.name?.toLowerCase().trim();
    const productCategory = product.category?.toLowerCase().trim();
    const categoryName = category.name?.toLowerCase().trim();

    return (
      productName === categoryName ||
      productCategory === categoryName
    );
  }).length;
};

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="home-page">

      {/* =================================
          HERO SECTION
      ================================= */}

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
              FRESH & ORGANIC
            </span>

            <h1>
              Fresh Fruits
              <br />
              for a <span>Healthier Life.</span>
            </h1>

            <p>
              Discover a wide variety of fresh, high-quality fruits
              delivered to your home, fresh from nature.
            </p>

            <Link to="/shop" className="hero-button">
              Shop Now
              <ArrowRight size={19} />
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

      {/* =================================
          SHOP BY CATEGORY
      ================================= */}

      <section className="section categories-section">

        <div className="container">

          <div className="section-heading">

            <div>
              <span className="section-label">
                EXPLORE
              </span>

              <h2>Shop by Category</h2>

              <p>
                Find your favorite fresh fruits.
              </p>
            </div>

            <Link to="/shop" className="text-link">
              View All
              <ArrowRight size={17} />
            </Link>

          </div>

          {categoryLoading ? (
            <p className="products-message">
              Loading categories...
            </p>
          ) : categoryError ? (
            <p className="products-message">
              {categoryError}
            </p>
          ) : categories.length === 0 ? (
            <p className="products-message">
              No categories available.
            </p>
          ) : (

            <div className="category-carousel">

              {/* PREVIOUS BUTTON */}

              <button
                type="button"
                className="category-arrow category-prev"
                aria-label="Previous categories"
                onClick={() => scrollCategories(-1)}
              >
                <ArrowRight size={20} />
              </button>

              {/* CATEGORY TRACK */}

              <div
                className="category-grid"
                ref={categoryTrackRef}
                onMouseEnter={() =>
                  setIsCategoryHovered(true)
                }
                onMouseLeave={() =>
                  setIsCategoryHovered(false)
                }
              >

                {[...categories, ...categories].map(
                  (item, index) => {
                    const count = getCategoryCount(item);

                    const isDuplicate =
                      index >= categories.length;

                    return (
                      <Link
                        to={`/shop?category=${item.slug}`}
                        className="category-card"
                        key={`${item.id}-${index}`}
                        tabIndex={isDuplicate ? -1 : 0}
                        aria-hidden={
                          isDuplicate ? "true" : undefined
                        }
                      >

                        <div className="category-image">

                          <img
                            src={item.image_url}
                            alt={item.name}
                            loading="lazy"
                          />

                        </div>

                        <div className="category-info">

                          <h3>{item.name}</h3>

                          <p>{item.description}</p>

                          <span className="category-count">
                            {count} Products
                          </span>

                          <span className="category-explore">
                            Explore
                            <ArrowRight size={14} />
                          </span>

                        </div>

                      </Link>
                    );
                  }
                )}

              </div>

              {/* NEXT BUTTON */}

              <button
                type="button"
                className="category-arrow category-next"
                aria-label="Next categories"
                onClick={() => scrollCategories(1)}
              >
                <ArrowRight size={20} />
              </button>

            </div>
          )}

        </div>
      </section>

      {/* =================================
          FEATURED PRODUCTS
      ================================= */}

      <section className="section products-section">

        <div className="container">

          <div className="section-heading">

            <div>
              <span className="section-label">
                OUR PRODUCTS
              </span>

              <h2>Featured Products</h2>

              <p>
                Fresh picks, selected for you.
              </p>
            </div>

            <Link to="/shop" className="text-link">
              Shop All
              <ArrowRight size={17} />
            </Link>

          </div>

          {loading ? (
            <p className="products-message">
              Loading products...
            </p>
          ) : error ? (
            <p className="products-message">
              {error}
            </p>
          ) : products.length === 0 ? (
            <p className="products-message">
              No products available.
            </p>
          ) : (

            <div className="home-product-grid">

              {products.map((product) => {

                const discount =
                  Number(product.original_price) >
                  Number(product.price)
                    ? Math.round(
                        (
                          (
                            Number(product.original_price) -
                            Number(product.price)
                          ) /
                          Number(product.original_price)
                        ) * 100
                      )
                    : 0;

                const quantity = getQuantity(product);

                const outOfStock =
                  Number(product.stock) <= 0;

                const isFavorite =
                  favorites.includes(product.id);

                return (

                  <article
                    className="home-product-card"
                    key={product.id}
                  >

                    {/* PRODUCT IMAGE */}

                    <div className="home-product-image-wrapper">

                      <Link
                        to={`/product/${product.id}`}
                        className="home-product-image-link"
                      >

                        {product.image_url ? (

                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="home-product-image"
                          />

                        ) : (

                          <div className="home-product-emoji">
                            {product.emoji || "🍎"}
                          </div>

                        )}

                      </Link>

                      {product.badge && (
                        <span className="home-product-tag">
                          {product.badge}
                        </span>
                      )}

                      <button
                        type="button"
                        className={`home-product-favorite ${
                          isFavorite ? "active" : ""
                        }`}
                        onClick={() =>
                          toggleFavorite(product.id)
                        }
                        aria-label="Toggle favorite"
                      >

                        <Heart
                          size={19}
                          fill={
                            isFavorite
                              ? "currentColor"
                              : "none"
                          }
                        />

                      </button>

                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div className="home-product-info">

                      <span className="home-product-category">
                        {product.category}
                      </span>

                      <Link
                        to={`/product/${product.id}`}
                        className="home-product-name-link"
                      >
                        <h3>{product.name}</h3>
                      </Link>

                      {/* PRICE */}

                      <div className="home-product-pricing">

                        <strong>
                          {formatPrice(product.price)}
                        </strong>

                        {discount > 0 && (
                          <>
                            <del>
                              {formatPrice(
                                product.original_price
                              )}
                            </del>

                            <span className="home-product-discount">
                              {discount}% OFF
                            </span>
                          </>
                        )}

                      </div>

                      {/* QUANTITY AND ADD TO CART */}

                      <div className="home-product-actions">

                        <div className="home-quantity">

                          <button
                            type="button"
                            onClick={() =>
                              updateProductQuantity(
                                product,
                                -1
                              )
                            }
                            disabled={
                              quantity <= 1 || outOfStock
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span>{quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateProductQuantity(
                                product,
                                1
                              )
                            }
                            disabled={
                              outOfStock ||
                              quantity >= Number(product.stock)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <button
                          type="button"
                          className="home-product-add"
                          onClick={() =>
                            handleAddToCart(product)
                          }
                          disabled={outOfStock}
                        >

                          <ShoppingBasket size={18} />

                          <span>
                            {outOfStock
                              ? "Out of Stock"
                              : "Add to Cart"}
                          </span>

                        </button>

                      </div>

                    </div>

                  </article>

                );
              })}

            </div>
          )}

        </div>
      </section>

      {/* =================================
          WHY CHOOSE US
      ================================= */}

      <section className="section why-section">

        <div className="container">

          <div className="why-heading">

            <span className="section-label">
              WHY FRUITZ
            </span>

            <h2>Freshness You Can Trust</h2>

            <p>
              We bring nature's goodness straight to your home.
            </p>

          </div>

          <div className="why-grid">

            <div className="why-card">
              <Leaf />
              <h3>100% Fresh</h3>
              <p>
                Carefully selected fresh fruits every day.
              </p>
            </div>

            <div className="why-card">
              <Truck />
              <h3>Fast Delivery</h3>
              <p>
                Convenient delivery right to your doorstep.
              </p>
            </div>

            <div className="why-card">
              <ShieldCheck />
              <h3>Quality Guarantee</h3>
              <p>
                Quality products you can trust and enjoy.
              </p>
            </div>

            <div className="why-card">
              <Star />
              <h3>Best Selection</h3>
              <p>
                A wide variety of fruits for everyone.
              </p>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}

export default Home;