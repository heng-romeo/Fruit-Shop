
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ShoppingBasket,
  Heart,
  Minus,
  Plus,
  Check,
} from "lucide-react";

import api from "../services/api";
import { useCart } from "../context/CartContext";
import "./Shop.css";
import coverShop from "../assets/images/cover-shop.png";

const toSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function Shop() {
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  // =========================
  // STATE
  // =========================

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [category, setCategory] = useState(
    searchParams.get("category") || "all"
  );

  const [quantities, setQuantities] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [addedProducts, setAddedProducts] = useState([]);

  // =========================
  // SYNC CATEGORY WITH URL
  // =========================

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  // =========================
  // FETCH PRODUCTS
  // =========================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.getProducts();

        const items = (data.products || []).map((product) => ({
          ...product,
          id: Number(product.id),
          category_id:
            product.category_id !== null &&
            product.category_id !== undefined
              ? Number(product.category_id)
              : null,
          price: Number(product.price || 0),
          original_price: Number(product.original_price || 0),
          stock: Number(product.stock || 0),
        }));

        console.log("API Products:", items.length);
        console.log(
          "Product Names:",
          items.map((product) => product.name)
        );

        setProducts(items);
      } catch (err) {
        console.error("Fetch Products Error:", err);
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // =========================
  // FETCH ACTIVE CATEGORIES
  // =========================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);

        const data = await api.getCategories();

        const items = (data.categories || []).map((item) => ({
          ...item,
          id: Number(item.id),
        }));

        setCategories(items);

        console.log("API Categories:", items.length);
        console.log(
          "Category Names:",
          items.map((item) => item.name)
        );
      } catch (err) {
        console.error("Fetch Categories Error:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // =========================
  // DYNAMIC CATEGORIES
  // =========================

  const selectedCategory = categories.find(
    (item) => item.slug === category
  );

  const categoryOptions = [
    {
      id: "all",
      name: "All",
      slug: "all",
    },
    ...categories,
  ];

  // =========================
  // FILTER PRODUCTS
  // =========================

  const filteredProducts = products.filter((product) => {
    const searchTerm = search.toLowerCase().trim();

    const matchSearch =
      product.name?.toLowerCase().includes(searchTerm) ||
      product.category?.toLowerCase().includes(searchTerm) ||
      product.category_name?.toLowerCase().includes(searchTerm);

    const matchCategory =
      category === "all" ||
      (
        selectedCategory &&
        (
          product.category_id === selectedCategory.id ||
          product.category_slug === selectedCategory.slug ||
          toSlug(
            product.category_name || product.category
          ) === selectedCategory.slug
        )
      );

    return matchSearch && matchCategory;
  });

  // Debug
  console.log("Total Products:", products.length);
  console.log("Total Categories:", categories.length);
  console.log("Filtered Products:", filteredProducts.length);

  // =========================
  // CHANGE CATEGORY
  // =========================

  const handleCategoryChange = (item) => {
    const slug = item.slug;

    setCategory(slug);

    if (slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  // =========================
  // FORMAT PRICE
  // =========================

  const formatPrice = (price) =>
    `$${Number(price || 0).toFixed(2)}`;

  // =========================
  // PRODUCT QUANTITY
  // =========================

  const getQuantity = (product) =>
    quantities[product.id] || 1;

  const increaseQuantity = (product) => {
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min(
        (current[product.id] || 1) + 1,
        product.stock
      ),
    }));
  };

  const decreaseQuantity = (product) => {
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.max(
        (current[product.id] || 1) - 1,
        1
      ),
    }));
  };

  // =========================
  // FAVORITES
  // =========================

  const toggleFavorite = (productId) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  // =========================
  // ADD TO CART
  // =========================

  const handleAddToCart = (product) => {
    if (product.stock <= 0) return;

    addToCart(product, getQuantity(product));

    setAddedProducts((current) => [
      ...current.filter((id) => id !== product.id),
      product.id,
    ]);

    window.setTimeout(() => {
      setAddedProducts((current) =>
        current.filter((id) => id !== product.id)
      );
    }, 1500);
  };

  // =========================
  // RENDER
  // =========================

  return (
    <main className="shop-page">

      {/* SHOP HERO */}
      <section
        className="shop-hero"
        style={{ backgroundImage: `url(${coverShop})` }}
      >
        <div className="shop-hero-overlay">
          <div className="shop-hero-content">

            <span className="shop-hero-label">
              FRESH & ORGANIC
            </span>

            <h1>
              Discover the Taste
              <br />
              of <span>Fresh Fruits.</span>
            </h1>

            <p>
              Discover fresh, sweet, and nutritious fruits
              <br className="desktop-break" />
              carefully selected for your healthy lifestyle.
            </p>

            <a
              href="#shop-products"
              className="shop-hero-button"
            >
              Explore Products
              <ShoppingBasket size={19} />
            </a>

            <div className="shop-hero-benefits">
              <span>✓ Fresh Quality</span>
              <span>✓ Natural Taste</span>
              <span>✓ Fast Delivery</span>
            </div>

          </div>
        </div>
      </section>

      {/* SHOP CONTENT */}
      <section
        className="shop-content"
        id="shop-products"
      >
        <div className="shop-container">

          {/* HEADING */}
          <div className="shop-section-heading">
            <span className="section-label">
              OUR COLLECTION
            </span>

            <h2>
              {category === "all"
                ? "Shop Fresh Fruits"
                : `Shop ${
                    selectedCategory?.name ||
                    category.replace(/-/g, " ")
                  }`}
            </h2>

            <p>
              Discover fresh and delicious fruits
              for your healthy lifestyle.
            </p>
          </div>

          {/* SEARCH */}
          <div className="shop-toolbar">

            <div className="shop-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search fruits..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <span className="shop-count">
              {filteredProducts.length} Products
            </span>

          </div>

          {/* DYNAMIC CATEGORY FILTER */}
          <div className="shop-categories">

            {categoriesLoading ? (
              <p className="products-message">
                Loading categories...
              </p>
            ) : (
              categoryOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`shop-category ${
                    category === item.slug ? "active" : ""
                  }`}
                  onClick={() => handleCategoryChange(item)}
                >
                  {item.name}
                </button>
              ))
            )}

          </div>

          {/* PRODUCT GRID */}
          {loading ? (
            <p className="products-message">
              Loading products...
            </p>
          ) : error ? (
            <p className="products-message">
              {error}
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="products-message">
              No products found.
            </p>
          ) : (
            <div className="product-grid">

              {filteredProducts.map((product) => {
                const quantity = getQuantity(product);

                const isFavorite =
                  favorites.includes(product.id);

                const isAdded =
                  addedProducts.includes(product.id);

                const discount =
                  product.original_price > product.price
                    ? Math.round(
                        ((product.original_price -
                          product.price) /
                          product.original_price) *
                          100
                      )
                    : 0;

                return (
                  <article
                    className="product-card"
                    key={product.id}
                  >

                    {/* IMAGE AREA */}
                    <div className="product-image-wrapper">

                      <Link
                        to={`/product/${product.id}`}
                        className="product-image-link"
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <div className="product-emoji">
                            {product.emoji || "🍎"}
                          </div>
                        )}
                      </Link>

                      {product.badge && (
                        <span className="product-tag">
                          {product.badge}
                        </span>
                      )}

                      <button
                        type="button"
                        className={`product-favorite ${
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
                    <div className="product-info">

                      <span className="product-category">
                        {product.category_name ||
                          product.category}
                      </span>

                      <Link
                        to={`/product/${product.id}`}
                        className="product-name-link"
                      >
                        <h3>{product.name}</h3>
                      </Link>

                      {/* PRICE */}
                      <div className="product-pricing">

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

                            <span className="product-discount">
                              {discount}% OFF
                            </span>
                          </>
                        )}

                      </div>

                      {/* ACTIONS */}
                      <div className="product-card-actions">

                        <div className="product-quantity">

                          <button
                            type="button"
                            onClick={() =>
                              decreaseQuantity(product)
                            }
                            disabled={quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={16} />
                          </button>

                          <span>{quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              increaseQuantity(product)
                            }
                            disabled={
                              product.stock <= 0 ||
                              quantity >= product.stock
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={16} />
                          </button>

                        </div>

                        <button
                          type="button"
                          className={`product-add-button ${
                            isAdded ? "added" : ""
                          }`}
                          disabled={product.stock <= 0}
                          onClick={() =>
                            handleAddToCart(product)
                          }
                        >
                          {product.stock <= 0 ? (
                            "Out of Stock"
                          ) : isAdded ? (
                            <>
                              <Check size={18} />
                              Added
                            </>
                          ) : (
                            <>
                              <ShoppingBasket size={18} />
                              Add to Cart
                            </>
                          )}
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

    </main>
  );
}

export default Shop;
