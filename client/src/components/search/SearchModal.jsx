
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  X,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import api from "../../services/api";
import "./SearchModal.css";

function SearchModal({ isOpen, onClose }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch products from API
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.getProducts();

        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Search Products Error:", err);

        if (!cancelled) {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Keyboard Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Reset search when opening
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Search products by name and category
  const filteredProducts = products.filter((product) =>
    `${product.name || ""} ${product.category || ""}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

  const popularSearches = [
    "Apple",
    "Orange",
    "Mango",
    "Banana",
    "Grapes",
  ];

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const formatPrice = (price) =>
    `$${Number(price || 0).toFixed(2)}`;

  return (
    <div
      className="search-modal-overlay"
      onClick={handleBackdropClick}
    >
      <div
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-title"
      >

        {/* HEADER */}
        <div className="search-modal-header">

          <div>
            <span className="search-modal-label">
              FRUITZ STORE
            </span>

            <h2 id="search-modal-title">
              Find Your Favorite Fruits
            </h2>
          </div>

          <button
            type="button"
            className="search-close-button"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={22} />
          </button>

        </div>

        {/* SEARCH INPUT */}
        <div className="search-input-wrapper">

          <Search size={21} />

          <input
            type="search"
            placeholder="Search fruits..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            autoFocus
            aria-label="Search products"
          />

          {searchTerm && (
            <button
              type="button"
              className="search-clear-button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}

        </div>

        {/* POPULAR SEARCHES */}
        {!searchTerm && (
          <div className="popular-searches">

            <span>POPULAR SEARCHES</span>

            <div className="popular-search-list">

              {popularSearches.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setSearchTerm(item)}
                >
                  {item}
                </button>
              ))}

            </div>
          </div>
        )}

        {/* SEARCH RESULTS */}
        <div className="search-results">

          {searchTerm && (
            <div className="search-results-heading">

              <span>Search Results</span>

              <small>
                {loading
                  ? "Searching..."
                  : `${filteredProducts.length} products found`}
              </small>

            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="search-empty">
              <Search size={30} />
              <p>Loading products...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="search-empty">
              <ShoppingBag size={34} />
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          )}

          {/* PRODUCT RESULTS */}
          {!loading &&
            !error &&
            searchTerm &&
            filteredProducts.length > 0 && (

              <div className="search-product-list">

                {filteredProducts.map((product) => (
                  <Link
                    to={`/product/${product.id}`}
                    className="search-product-item"
                    key={product.id}
                    onClick={onClose}
                  >

                    {/* REAL PRODUCT IMAGE */}
                    <div className="search-product-image">

                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="search-image-placeholder">
                          <ShoppingBag size={22} />
                        </div>
                      )}

                    </div>

                    {/* PRODUCT INFORMATION */}
                    <div className="search-product-info">

                      <h3>{product.name}</h3>

                      <span>{product.category}</span>

                    </div>

                    {/* PRICE */}
                    <div className="search-product-price">

                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      <ArrowUpRight size={18} />

                    </div>

                  </Link>
                ))}

              </div>
            )}

          {/* EMPTY RESULTS */}
          {!loading &&
            !error &&
            searchTerm &&
            filteredProducts.length === 0 && (

              <div className="search-empty">

                <ShoppingBag size={34} />

                <h3>No products found</h3>

                <p>
                  Try searching with another fruit name.
                </p>

              </div>
            )}

        </div>

        {/* FOOTER */}
        <div className="search-modal-footer">

          <span>Fresh fruits, healthy life.</span>

          <button
            type="button"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>
    </div>
  );
}

export default SearchModal;
