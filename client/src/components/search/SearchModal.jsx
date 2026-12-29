import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X, ArrowUpRight, ShoppingBag } from "lucide-react";

import products from "../../data/products";
import "./SearchModal.css";

function SearchModal({ isOpen, onClose }) {
  const [searchTerm, setSearchTerm] = useState("");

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

  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase()),
  );

  const popularSearches = ["Apple", "Orange", "Mango", "Banana", "Grapes"];

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="search-modal-overlay" onClick={handleBackdropClick}>
      <div
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-title"
      >
        {/* Header */}
        <div className="search-modal-header">
          <div>
            <span className="search-modal-label">FRUITZ STORE</span>

            <h2 id="search-modal-title">Find Your Favorite Fruits</h2>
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

        {/* Search Input */}
        <div className="search-input-wrapper">
          <Search size={21} />

          <input
            type="search"
            placeholder="Search fruits..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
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

        {/* Popular Searches */}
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

        {/* Search Results */}
        <div className="search-results">
          {searchTerm && (
            <div className="search-results-heading">
              <span>Search Results</span>

              <small>{filteredProducts.length} products found</small>
            </div>
          )}

          {searchTerm && filteredProducts.length > 0 && (
            <div className="search-product-list">
              {filteredProducts.map((product) => (
                <Link
                  to={`/product/${product.id}`}
                  className="search-product-item"
                  key={product.id}
                  onClick={onClose}
                >
                  <div className="search-product-emoji">{product.emoji}</div>

                  <div className="search-product-info">
                    <h3>{product.name}</h3>
                    <span>{product.category}</span>
                  </div>

                  <div className="search-product-price">
                    <strong>${product.price.toFixed(2)}</strong>

                    <ArrowUpRight size={18} />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {searchTerm && filteredProducts.length === 0 && (
            <div className="search-empty">
              <ShoppingBag size={34} />

              <h3>No products found</h3>

              <p>Try searching with another fruit name.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="search-modal-footer">
          <span>Fresh fruits, healthy life.</span>

          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default SearchModal;
