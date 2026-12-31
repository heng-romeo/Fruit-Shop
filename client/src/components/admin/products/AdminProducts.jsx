
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Package,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  AlertCircle,
  X,
  Save,
  ImagePlus,
  Upload,
  RotateCcw,
  CheckCircle2,
  Ban,
  Layers,
  LayoutGrid,
  List,
  Download,
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";

import api from "../../../services/api";
import "./AdminProducts.css";

const initialForm = {
  name: "",
  category_id: "",
  price: "",
  original_price: "",
  unit: "kg",
  stock: "",
  image_url: "",
  emoji: "",
  description: "",
  badge: "",
  is_active: true,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewMode, setViewMode] = useState("list");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [selectedProducts, setSelectedProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [deleting, setDeleting] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [restoringId, setRestoringId] = useState(null);
  const [restoreMessage, setRestoreMessage] = useState("");
  const [restoreError, setRestoreError] = useState("");

  // Fetch Products and Categories
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productData, categoryData] = await Promise.all([
        api.getAllProducts(),
        api.getCategories(),
      ]);

      setProducts(productData.products || []);
      setCategories(categoryData.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(keyword) ||
        product.category_name?.toLowerCase().includes(keyword);

      const matchesCategory =
        categoryFilter === "all" ||
        String(product.category_id) === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && product.is_active) ||
        (statusFilter === "inactive" && !product.is_active);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  // Statistics
  const activeCount = products.filter(
    (product) => product.is_active
  ).length;

  const inactiveCount = products.length - activeCount;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const formatPrice = (price) =>
    `$${Number(price || 0).toFixed(2)}`;

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage)
  );

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
    setSelectedProducts([]);
  }, [search, categoryFilter, statusFilter, itemsPerPage]);

  // Select Products
  const toggleSelectProduct = (id) => {
    setSelectedProducts((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const pageIds = currentProducts.map((product) => product.id);

    const allSelected = pageIds.every((id) =>
      selectedProducts.includes(id)
    );

    if (allSelected) {
      setSelectedProducts((prev) =>
        prev.filter((id) => !pageIds.includes(id))
      );
    } else {
      setSelectedProducts((prev) => [
        ...new Set([...prev, ...pageIds]),
      ]);
    }
  };

  // Export CSV
  const exportProducts = () => {
    const headers = [
      "ID",
      "Product Name",
      "Category",
      "Price",
      "Original Price",
      "Unit",
      "Stock",
      "Status",
    ];

    const rows = filteredProducts.map((product) => [
      product.id,
      product.name,
      product.category_name || "",
      product.price,
      product.original_price || "",
      product.unit || "",
      product.stock,
      product.is_active ? "Active" : "Inactive",
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "fruitz-products.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Form Handler
  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetImage = () => {
    if (previewUrl && selectedImage) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedImage(null);
    setPreviewUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Add Product
  const openAddForm = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setFormError("");
    setFormSuccess("");
    resetImage();
    setShowForm(true);
  };

  // Edit Product
  const openEditForm = (product) => {
    setEditingProduct(product);

    setForm({
      name: product.name || "",
      category_id: String(product.category_id || ""),
      price: String(product.price ?? ""),
      original_price:
        product.original_price == null
          ? ""
          : String(product.original_price),
      unit: product.unit || "kg",
      stock: String(product.stock ?? ""),
      image_url: product.image_url || "",
      emoji: product.emoji || "",
      description: product.description || "",
      badge: product.badge || "",
      is_active: product.is_active === true,
    });

    setFormError("");
    setFormSuccess("");
    resetImage();
    setPreviewUrl(product.image_url || "");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingProduct(null);
    setForm(initialForm);
    setFormError("");
    setFormSuccess("");
    resetImage();
  };

  // Image Selection
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Only JPG, PNG and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must not exceed 5MB.");
      event.target.value = "";
      return;
    }

    if (previewUrl && selectedImage) {
      URL.revokeObjectURL(previewUrl);
    }

    setFormError("");
    setFormSuccess("");
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removeSelectedImage = () => {
    resetImage();

    setForm((prev) => ({
      ...prev,
      image_url: "",
    }));
  };

  // Save Product
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    if (!form.name.trim()) {
      setFormError("Please enter product name.");
      return;
    }

    if (!form.category_id) {
      setFormError("Please select a category.");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setFormError("Please enter a valid price.");
      return;
    }

    if (
      form.original_price !== "" &&
      (
        !Number.isFinite(Number(form.original_price)) ||
        Number(form.original_price) < Number(form.price)
      )
    ) {
      setFormError(
        "Original price must be greater than or equal to price."
      );
      return;
    }

    if (
      form.stock === "" ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      setFormError("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = form.image_url;

      if (selectedImage) {
        setUploading(true);

        const uploadResult =
          await api.uploadProductImage(selectedImage);

        if (!uploadResult.success || !uploadResult.image_url) {
          throw new Error(
            uploadResult.message || "Image upload failed."
          );
        }

        imageUrl = uploadResult.image_url;
        setUploading(false);
      }

      const productData = {
        ...form,
        name: form.name.trim(),
        category_id: Number(form.category_id),
        price: Number(form.price),
        original_price:
          form.original_price === ""
            ? null
            : Number(form.original_price),
        stock: Number(form.stock),
        image_url: imageUrl || null,
      };

      let result;

      if (editingProduct) {
        result = await api.updateProduct(
          editingProduct.id,
          productData
        );
      } else {
        result = await api.createProduct(productData);
      }

      if (!result.success) {
        throw new Error(
          result.message || "Failed to save product."
        );
      }

      setFormSuccess(
        editingProduct
          ? "Product updated successfully!"
          : "Product created successfully!"
      );

      resetImage();
      await fetchData();

      setTimeout(() => {
        setShowForm(false);
        setEditingProduct(null);
        setForm(initialForm);
        setFormSuccess("");
      }, 900);
    } catch (err) {
      setFormError(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  // Delete Product
  const openDeleteConfirm = (product) => {
    setDeleteError("");
    setDeleteProduct(product);
  };

  const closeDeleteConfirm = () => {
    if (deleting) return;

    setDeleteProduct(null);
    setDeleteError("");
  };

  const handleDeleteProduct = async () => {
    if (!deleteProduct || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const result = await api.deleteProduct(deleteProduct.id);

      if (!result.success) {
        throw new Error(
          result.message || "Failed to delete product."
        );
      }

      setDeleteProduct(null);
      await fetchData();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  // Restore Product
  const handleRestoreProduct = async (product) => {
    if (restoringId !== null) return;

    try {
      setRestoringId(product.id);
      setRestoreMessage("");
      setRestoreError("");

      const result = await api.restoreProduct(product.id);

      if (!result.success) {
        throw new Error(
          result.message || "Failed to restore product."
        );
      }

      setRestoreMessage(
        `${product.name} restored successfully!`
      );

      await fetchData();
    } catch (err) {
      setRestoreError(
        err.message || "Failed to restore product."
      );
    } finally {
      setRestoringId(null);
    }
  };

  // Product Image
  const ProductImage = ({ product, large = false }) => (
    <div className={`admin-product-image ${large ? "large" : ""}`}>
      {product.image_url ? (
        <img src={product.image_url} alt={product.name} />
      ) : (
        <span>{product.emoji || "🍎"}</span>
      )}
    </div>
  );

  // Product Actions
  const ProductActions = ({ product }) => (
    <div className="admin-product-actions">
      {product.is_active ? (
        <>
          <button
            type="button"
            title="Edit product"
            onClick={() => openEditForm(product)}
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            title="Delete product"
            className="delete-action"
            onClick={() => openDeleteConfirm(product)}
          >
            <Trash2 size={16} />
          </button>
        </>
      ) : (
        <button
          type="button"
          title="Restore product"
          className="restore-action"
          onClick={() => handleRestoreProduct(product)}
          disabled={restoringId !== null}
        >
          {restoringId === product.id ? (
            <RefreshCw
              size={16}
              className="admin-products-spinner"
            />
          ) : (
            <RotateCcw size={16} />
          )}
        </button>
      )}
    </div>
  );

  // Stock Progress
  const getStockPercentage = (stock) =>
    Math.min((Number(stock || 0) / 150) * 100, 100);

  return (
    <div className="admin-products">

      {/* Header */}
      <div className="admin-products-header">
        <div className="admin-products-title">
          <div className="admin-products-title-icon">
            <Package size={26} />
          </div>

          <div>
            <h1>Products Management</h1>
            <p>Manage your FRUITZ store products.</p>
          </div>
        </div>

        <div className="admin-products-header-actions">
          <button
            type="button"
            className="admin-export-btn"
            onClick={exportProducts}
          >
            <Download size={17} />
            Export
          </button>

          <button
            className="admin-add-product-btn"
            type="button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="product-stats-grid">

        <div className="product-stat-card total">
          <div className="product-stat-icon">
            <Layers size={24} />
          </div>
          <div>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="product-stat-card active">
          <div className="product-stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p>Active Products</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="product-stat-card inactive">
          <div className="product-stat-icon">
            <Ban size={24} />
          </div>
          <div>
            <p>Inactive Products</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <div className="product-stat-card stock">
          <div className="product-stat-icon">
            <Package size={24} />
          </div>
          <div>
            <p>Total Stock</p>
            <h2>{totalStock.toLocaleString()}</h2>
          </div>
        </div>

      </div>

      {/* Toolbar */}
      <div className="admin-products-toolbar">

        <div className="admin-products-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="admin-products-filter"
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value)
          }
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={String(category.id)}
            >
              {category.name}
            </option>
          ))}
        </select>

        <select
          className="admin-products-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="all">All Status</option>
          <option value="active">Active Products</option>
          <option value="inactive">Inactive Products</option>
        </select>

        <button
          className="admin-products-refresh"
          type="button"
          onClick={fetchData}
          title="Refresh products"
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "admin-products-spinner" : ""}
          />
        </button>

        {/* View Switcher */}
        <div className="product-view-switcher">
          <button
            type="button"
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
            title="List View"
          >
            <List size={19} />
          </button>

          <button
            type="button"
            className={viewMode === "grid" ? "active" : ""}
            onClick={() => setViewMode("grid")}
            title="Grid View"
          >
            <LayoutGrid size={19} />
          </button>
        </div>

      </div>

      {/* Summary */}
      <div className="admin-products-summary">
        <span>
          Total Products: <strong>{products.length}</strong>
        </span>

        <span>
          Active: <strong>{activeCount}</strong>
          {" | "}
          Inactive: <strong>{inactiveCount}</strong>
        </span>

        <span>
          Showing: <strong>{filteredProducts.length}</strong>
        </span>
      </div>

      {/* Notifications */}
      {restoreMessage && (
        <div className="product-form-alert success">
          {restoreMessage}
        </div>
      )}

      {restoreError && (
        <div className="product-form-alert error">
          <AlertCircle size={17} />
          {restoreError}
        </div>
      )}

      {/* Product Content */}
      {loading ? (
        <div className="admin-products-message">
          <RefreshCw
            className="admin-products-spinner"
            size={28}
          />
          <p>Loading products...</p>
        </div>
      ) : error ? (
        <div className="admin-products-message admin-products-error">
          <AlertCircle size={28} />
          <p>{error}</p>
          <button type="button" onClick={fetchData}>
            Try Again
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="admin-products-message">
          <Package size={34} />
          <h3>No Products Found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          {/* LIST VIEW */}
          {viewMode === "list" && (
            <div className="admin-products-table-wrapper">
              <table className="admin-products-table">

                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        checked={
                          currentProducts.length > 0 &&
                          currentProducts.every((product) =>
                            selectedProducts.includes(product.id)
                          )
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentProducts.map((product) => (
                    <tr
                      key={product.id}
                      className={
                        product.is_active
                          ? ""
                          : "inactive-product-row"
                      }
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product.id)}
                          onChange={() =>
                            toggleSelectProduct(product.id)
                          }
                        />
                      </td>

                      <td>
                        <div className="admin-product-info">
                          <ProductImage product={product} />
                          <div>
                            <strong>{product.name}</strong>
                            <small>Product #{product.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="product-category-badge">
                          {product.category_name || "Uncategorized"}
                        </span>
                      </td>

                      <td className="admin-product-price">
                        <div className="product-price-display">
                          <strong>{formatPrice(product.price)}</strong>
                          {product.original_price &&
                            Number(product.original_price) >
                            Number(product.price) && (
                              <del>
                                {formatPrice(product.original_price)}
                              </del>
                            )}
                        </div>
                      </td>

                      <td>
                        <div className="product-stock-info">
                          <strong>{product.stock}</strong>
                          <div className="product-stock-bar">
                            <div
                              className={`product-stock-fill ${
                                Number(product.stock) <= 10
                                  ? "low"
                                  : ""
                              }`}
                              style={{
                                width: `${getStockPercentage(product.stock)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`product-status ${
                            product.is_active
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <ProductActions product={product} />
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {/* GRID VIEW */}
          {viewMode === "grid" && (
            <div className="admin-products-grid">
              {currentProducts.map((product) => (
                <div
                  className={`admin-product-card ${
                    !product.is_active ? "inactive-card" : ""
                  }`}
                  key={product.id}
                >
                  <div className="admin-product-card-image">
                    <ProductImage product={product} large />

                    {product.badge && (
                      <span className="admin-product-card-badge">
                        {product.badge}
                      </span>
                    )}

                    <button
                      type="button"
                      className="admin-product-card-heart"
                      title="Product"
                    >
                      <Heart size={18} />
                    </button>
                  </div>

                  <div className="admin-product-card-body">
                    <small className="admin-product-card-category">
                      {product.category_name || "Uncategorized"}
                    </small>

                    <h3>{product.name}</h3>

                    <div className="admin-product-card-price">
                      <strong>{formatPrice(product.price)}</strong>
                      {product.original_price &&
                        Number(product.original_price) >
                        Number(product.price) && (
                          <del>
                            {formatPrice(product.original_price)}
                          </del>
                        )}
                    </div>

                    <div className="admin-product-card-stock">
                      <span>
                        Stock: <strong>{product.stock}</strong>
                      </span>
                      <span
                        className={`product-status ${
                          product.is_active
                            ? "status-active"
                            : "status-inactive"
                        }`}
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="product-stock-bar">
                      <div
                        className={`product-stock-fill ${
                          Number(product.stock) <= 10 ? "low" : ""
                        }`}
                        style={{
                          width: `${getStockPercentage(product.stock)}%`,
                        }}
                      />
                    </div>

                    <ProductActions product={product} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="admin-products-pagination">

            <div className="pagination-left">
              <select
                value={itemsPerPage}
                onChange={(event) =>
                  setItemsPerPage(Number(event.target.value))
                }
              >
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>

              <span>
                Showing{" "}
                {filteredProducts.length === 0
                  ? 0
                  : (currentPage - 1) * itemsPerPage + 1}
                {" - "}
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredProducts.length
                )}
                {" of "}
                {filteredProducts.length} products
              </span>
            </div>

            <div className="pagination-controls">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
              >
                <ChevronLeft size={18} />
              </button>

              <span className="pagination-current">
                {currentPage}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(totalPages, prev + 1)
                  )
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>

          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {showForm && (
        <div
          className="product-modal-overlay"
          onMouseDown={closeForm}
        >
          <div
            className="product-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="product-modal-header">
              <div>
                <h2>
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p>Enter your product information below.</p>
              </div>

              <button
                type="button"
                className="product-modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">

                <label className="product-form-field">
                  Product Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="e.g. Dragon Fruit"
                    required
                  />
                </label>

                <label className="product-form-field">
                  Category *
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="product-form-field">
                  Price (USD) *
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={updateField}
                    placeholder="0.00"
                    required
                  />
                </label>

                <label className="product-form-field">
                  Original Price (USD)
                  <input
                    name="original_price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.original_price}
                    onChange={updateField}
                    placeholder="Optional"
                  />
                </label>

                <label className="product-form-field">
                  Unit
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={updateField}
                  >
                    <option value="kg">kg</option>
                    <option value="piece">piece</option>
                    <option value="pack">pack</option>
                    <option value="box">box</option>
                  </select>
                </label>

                <label className="product-form-field">
                  Stock *
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={updateField}
                    placeholder="0"
                    required
                  />
                </label>

                <label className="product-form-field">
                  Emoji
                  <input
                    name="emoji"
                    value={form.emoji}
                    onChange={updateField}
                    placeholder="🍎"
                  />
                </label>

                <label className="product-form-field">
                  Badge
                  <input
                    name="badge"
                    value={form.badge}
                    onChange={updateField}
                    placeholder="Popular / New / Sale"
                  />
                </label>

                {/* Image Upload */}
                <div className="product-form-field product-form-full">
                  <label>Product Image</label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    hidden
                  />

                  {previewUrl ? (
                    <div className="product-image-preview">
                      <img
                        src={previewUrl}
                        alt="Product preview"
                      />

                      <div className="product-image-preview-actions">
                        <button
                          type="button"
                          onClick={() =>
                            fileInputRef.current?.click()
                          }
                          disabled={saving}
                        >
                          <Upload size={16} />
                          Change Image
                        </button>

                        <button
                          type="button"
                          onClick={removeSelectedImage}
                          disabled={saving}
                        >
                          <Trash2 size={16} />
                          Remove
                        </button>
                      </div>

                      <small>
                        {selectedImage?.name || "Current product image"}
                      </small>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="product-image-upload"
                      onClick={() =>
                        fileInputRef.current?.click()
                      }
                      disabled={saving}
                    >
                      <ImagePlus size={32} />
                      <strong>Click to upload image</strong>
                      <span>JPG, PNG or WebP (Max 5MB)</span>
                    </button>
                  )}
                </div>

                <label className="product-form-field product-form-full">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Describe your product..."
                    rows="3"
                  />
                </label>

                <label className="product-form-checkbox">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={updateField}
                  />
                  Active Product
                </label>

              </div>

              {formError && (
                <div className="product-form-alert error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="product-form-alert success">
                  {formSuccess}
                </div>
              )}

              <div className="product-form-actions">
                <button
                  type="button"
                  className="product-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="product-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <RefreshCw
                      className="admin-products-spinner"
                      size={17}
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? uploading
                      ? "Uploading Image..."
                      : "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteProduct && (
        <div
          className="product-modal-overlay"
          onMouseDown={closeDeleteConfirm}
        >
          <div
            className="delete-confirm-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="delete-confirm-icon">
              <Trash2 size={26} />
            </div>

            <h2>Delete Product?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteProduct.name}</strong>?
            </p>

            <p className="delete-confirm-note">
              This product will become inactive and will no longer
              appear in the customer shop.
            </p>

            {deleteError && (
              <div className="product-form-alert error">
                <AlertCircle size={17} />
                {deleteError}
              </div>
            )}

            <div className="delete-confirm-actions">
              <button
                type="button"
                onClick={closeDeleteConfirm}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDeleteProduct}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="admin-products-spinner"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminProducts;
