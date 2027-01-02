
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Layers,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  ImagePlus,
  Upload,
  RotateCcw,
  CheckCircle2,
  Ban,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  FolderOpen,
  Package,
} from "lucide-react";

import api from "../../../services/api";
import "./AdminCategories.css";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  image_url: "",
  is_active: true,
};

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [deleteCategory, setDeleteCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [restoringId, setRestoringId] = useState(null);
  const [notice, setNotice] = useState("");

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api.getAllCategories();

      setCategories(result.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Statistics
  const activeCount = categories.filter(
    (category) => category.is_active
  ).length;

  const inactiveCount = categories.length - activeCount;

  const totalProducts = categories.reduce(
    (total, category) =>
      total + Number(category.product_count || 0),
    0
  );

  // Search and Filter
  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        category.name?.toLowerCase().includes(keyword) ||
        category.slug?.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.is_active) ||
        (statusFilter === "inactive" && !category.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / itemsPerPage)
  );

  const currentCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, itemsPerPage]);

  // Reset image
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

  // Open Add Modal
  const openAddForm = () => {
    resetImage();
    setEditingCategory(null);
    setForm(initialForm);
    setFormError("");
    setFormSuccess("");
    setShowForm(true);
  };

  // Open Edit Modal
  const openEditForm = (category) => {
    resetImage();

    setEditingCategory(category);

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image_url: category.image_url || "",
      is_active: category.is_active === true,
    });

    setPreviewUrl(category.image_url || "");
    setFormError("");
    setFormSuccess("");
    setShowForm(true);
  };

  // Close Modal
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingCategory(null);
    setForm(initialForm);
    setFormError("");
    setFormSuccess("");
    resetImage();
  };

  // Form Input
  const updateField = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Select Image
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

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError("");
    setFormSuccess("");
  };

  // Remove Image
  const removeImage = () => {
    resetImage();

    setForm((previous) => ({
      ...previous,
      image_url: "",
    }));
  };

  // Save Category
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    if (!form.name.trim()) {
      setFormError("Please enter category name.");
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
      }

      const categoryData = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        image_url: imageUrl || "",
        is_active: form.is_active,
      };

      const result = editingCategory
        ? await api.updateCategory(
            editingCategory.id,
            categoryData
          )
        : await api.createCategory(categoryData);

      if (!result.success) {
        throw new Error(
          result.message || "Failed to save category."
        );
      }

      setFormSuccess(
        editingCategory
          ? "Category updated successfully!"
          : "Category created successfully!"
      );

      await fetchCategories();

      setTimeout(() => {
        setShowForm(false);
        setEditingCategory(null);
        setForm(initialForm);
        setFormSuccess("");
        resetImage();
      }, 900);
    } catch (err) {
      setFormError(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  // Delete Category
  const handleDelete = async () => {
    if (!deleteCategory || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const result = await api.deleteCategory(deleteCategory.id);

      if (!result.success) {
        throw new Error(
          result.message || "Failed to delete category."
        );
      }

      setDeleteCategory(null);
      setNotice(`${deleteCategory.name} deactivated successfully.`);

      await fetchCategories();
    } catch (err) {
      setDeleteError(err.message || "Failed to delete category.");
    } finally {
      setDeleting(false);
    }
  };

  // Restore Category
  const handleRestore = async (category) => {
    if (restoringId !== null) return;

    try {
      setRestoringId(category.id);
      setNotice("");

      const result = await api.restoreCategory(category.id);

      if (!result.success) {
        throw new Error(
          result.message || "Failed to restore category."
        );
      }

      setNotice(`${category.name} restored successfully.`);

      await fetchCategories();
    } catch (err) {
      setNotice(err.message || "Failed to restore category.");
    } finally {
      setRestoringId(null);
    }
  };

  // Category Image
  const CategoryImage = ({ category }) => (
    <div className="admin-category-image">
      {category.image_url ? (
        <img src={category.image_url} alt={category.name} />
      ) : (
        <FolderOpen size={35} />
      )}
    </div>
  );

  return (
    <div className="admin-categories">

      {/* Header */}
      <div className="admin-categories-header">
        <div className="admin-categories-title">
          <div className="admin-categories-title-icon">
            <Layers size={26} />
          </div>

          <div>
            <h1>Categories Management</h1>
            <p>Organize and manage your FRUITZ product categories.</p>
          </div>
        </div>

        <button
          type="button"
          className="admin-add-category-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="category-stats-grid">
        <div className="category-stat-card total">
          <div className="category-stat-icon">
            <Layers size={24} />
          </div>
          <div>
            <p>Total Categories</p>
            <h2>{categories.length}</h2>
          </div>
        </div>

        <div className="category-stat-card active">
          <div className="category-stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p>Active Categories</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="category-stat-card inactive">
          <div className="category-stat-icon">
            <Ban size={24} />
          </div>
          <div>
            <p>Inactive Categories</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <div className="category-stat-card products">
          <div className="category-stat-icon">
            <Package size={24} />
          </div>
          <div>
            <p>Products in Categories</p>
            <h2>{totalProducts}</h2>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-categories-toolbar">
        <div className="admin-categories-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="admin-categories-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All Status</option>
          <option value="active">Active Categories</option>
          <option value="inactive">Inactive Categories</option>
        </select>

        <button
          type="button"
          className="admin-categories-refresh"
          onClick={fetchCategories}
          disabled={loading}
          title="Refresh categories"
        >
          <RefreshCw
            size={17}
            className={loading ? "category-spinner" : ""}
          />
        </button>

        <div className="category-view-switcher">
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
      <div className="admin-categories-summary">
        <span>
          Total Categories: <strong>{categories.length}</strong>
        </span>

        <span>
          Active: <strong>{activeCount}</strong>
          {" | "}
          Inactive: <strong>{inactiveCount}</strong>
        </span>

        <span>
          Showing: <strong>{filteredCategories.length}</strong>
        </span>
      </div>

      {notice && (
        <div className="category-alert success">
          <CheckCircle2 size={17} />
          {notice}
          <button type="button" onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="admin-categories-message">
          <RefreshCw size={28} className="category-spinner" />
          <p>Loading categories...</p>
        </div>
      ) : error ? (
        <div className="admin-categories-message category-error">
          <AlertCircle size={28} />
          <p>{error}</p>
          <button type="button" onClick={fetchCategories}>
            Try Again
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="admin-categories-message">
          <FolderOpen size={35} />
          <h3>No Categories Found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          {/* GRID VIEW */}
          {viewMode === "grid" && (
            <div className="admin-categories-grid">
              {currentCategories.map((category) => (
                <div
                  className={`admin-category-card ${
                    !category.is_active ? "inactive-card" : ""
                  }`}
                  key={category.id}
                >
                  <div className="admin-category-card-image">
                    <CategoryImage category={category} />

                    <span
                      className={`category-status ${
                        category.is_active
                          ? "status-active"
                          : "status-inactive"
                      }`}
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="admin-category-card-body">
                    <div className="admin-category-card-heading">
                      <div>
                        <h3>{category.name}</h3>
                        <small>/{category.slug}</small>
                      </div>

                      <span className="category-count">
                        {category.product_count || 0}
                      </span>
                    </div>

                    <p className="admin-category-description">
                      {category.description || "No description available."}
                    </p>

                    <div className="admin-category-card-footer">
                      <span>
                        <Package size={15} />
                        {category.product_count || 0} Products
                      </span>

                      <div className="category-actions">
                        {category.is_active ? (
                          <>
                            <button
                              type="button"
                              title="Edit category"
                              onClick={() => openEditForm(category)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="delete-action"
                              title="Delete category"
                              onClick={() => {
                                setDeleteError("");
                                setDeleteCategory(category);
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="restore-action"
                            title="Restore category"
                            onClick={() => handleRestore(category)}
                            disabled={restoringId !== null}
                          >
                            {restoringId === category.id ? (
                              <RefreshCw size={16} className="category-spinner" />
                            ) : (
                              <RotateCcw size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LIST VIEW */}
          {viewMode === "list" && (
            <div className="admin-categories-table-wrapper">
              <table className="admin-categories-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentCategories.map((category) => (
                    <tr key={category.id}>
                      <td>
                        <div className="admin-category-info">
                          <CategoryImage category={category} />
                          <strong>{category.name}</strong>
                        </div>
                      </td>

                      <td>/{category.slug}</td>

                      <td>
                        <span className="category-product-count">
                          {category.product_count || 0}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`category-status ${
                            category.is_active
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {category.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="category-actions">
                          {category.is_active ? (
                            <>
                              <button
                                type="button"
                                title="Edit category"
                                onClick={() => openEditForm(category)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                className="delete-action"
                                title="Delete category"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteCategory(category);
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="restore-action"
                              title="Restore category"
                              onClick={() => handleRestore(category)}
                              disabled={restoringId !== null}
                            >
                              <RotateCcw size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {!loading && !error && filteredCategories.length > 0 && (
        <div className="admin-categories-pagination">
          <div className="category-page-size">
            <span>Rows per page</span>

            <select
              value={itemsPerPage}
              onChange={(event) =>
                setItemsPerPage(Number(event.target.value))
              }
            >
              <option value={8}>8</option>
              <option value={12}>12</option>
              <option value={20}>20</option>
            </select>
          </div>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <div className="category-pagination-buttons">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="category-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="category-modal">
            <div className="category-modal-header">
              <div>
                <h2>
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>
                <p>
                  {editingCategory
                    ? "Update category information."
                    : "Create a new product category."}
                </p>
              </div>

              <button
                type="button"
                className="category-modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-grid">
                <label className="category-form-field category-form-full">
                  Category Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="e.g. Dragon Fruit"
                    required
                  />
                </label>

                <label className="category-form-field category-form-full">
                  Slug
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={updateField}
                    placeholder="Auto-generated from category name"
                  />
                  <small>
                    Leave blank to generate automatically.
                  </small>
                </label>

                <label className="category-form-field category-form-full">
                  Description
                  <textarea
                    name="description"
                    rows="3"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Write category description..."
                  />
                </label>

                <div className="category-form-field category-form-full">
                  Category Image
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={handleImageChange}
                  />

                  {previewUrl ? (
                    <div className="category-image-preview">
                      <img src={previewUrl} alt="Category preview" />

                      <div className="category-image-preview-actions">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                        >
                          <Upload size={15} />
                          Change Image
                        </button>

                        <button
                          type="button"
                          onClick={removeImage}
                          disabled={uploading}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="category-image-upload"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus size={30} />
                      <strong>Upload Category Image</strong>
                      <span>JPG, PNG or WebP · Maximum 5MB</span>
                    </button>
                  )}
                </div>

                <label className="category-form-checkbox category-form-full">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={updateField}
                  />
                  Active Category
                </label>
              </div>

              {formError && (
                <div className="category-alert error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="category-alert success">
                  <CheckCircle2 size={17} />
                  {formSuccess}
                </div>
              )}

              <div className="category-form-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="category-spinner" />
                      {uploading ? "Uploading..." : "Saving..."}
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {editingCategory ? "Update Category" : "Create Category"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteCategory && (
        <div className="category-modal-overlay">
          <div className="category-delete-modal">
            <div className="category-delete-icon">
              <Trash2 size={26} />
            </div>

            <h2>Delete Category?</h2>

            <p>
              Are you sure you want to deactivate{" "}
              <strong>{deleteCategory.name}</strong>?
            </p>

            <p className="category-delete-note">
              This category will be hidden from the active category list.
              You can restore it later.
            </p>

            {deleteError && (
              <div className="category-alert error">
                <AlertCircle size={17} />
                {deleteError}
              </div>
            )}

            <div className="category-delete-actions">
              <button
                type="button"
                onClick={() => setDeleteCategory(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
