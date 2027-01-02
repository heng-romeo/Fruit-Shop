
const API_BASE_URL = "http://localhost:5001";

const api = {
  // =========================
  // PRODUCT API
  // =========================

  // Get all active products
  getProducts: async () => {
    const response = await fetch(`${API_BASE_URL}/api/products`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch products");
    }

    return data;
  },

  // Create Product
  createProduct: async (productData) => {
    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create product");
    }

    return data;
  },

  // Update Product
  updateProduct: async (id, productData) => {
    const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update product");
    }

    return data;
  },

  // Delete Product (Soft Delete)
  deleteProduct: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete product");
    }

    return data;
  },

  // Get All Products for Admin
  getAllProducts: async () => {
    const response = await fetch(
      `${API_BASE_URL}/api/products/admin/all`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch products");
    }

    return data;
  },

  // Restore Product
  restoreProduct: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/products/${id}/restore`,
      { method: "PATCH" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to restore product");
    }

    return data;
  },

  // =========================
  // CATEGORY API
  // =========================

  // Get all active categories (Customer Website)
  getCategories: async () => {
    const response = await fetch(`${API_BASE_URL}/api/categories`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch categories");
    }

    return data;
  },

  // Get all categories (Admin)
  getAllCategories: async () => {
    const response = await fetch(
      `${API_BASE_URL}/api/categories/admin/all`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch categories");
    }

    return data;
  },

  // Get category by slug
  getCategoryBySlug: async (slug) => {
    const response = await fetch(
      `${API_BASE_URL}/api/categories/${encodeURIComponent(slug)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch category");
    }

    return data;
  },

  // Create Category
  createCategory: async (categoryData) => {
    const response = await fetch(`${API_BASE_URL}/api/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create category");
    }

    return data;
  },

  // Update Category
  updateCategory: async (id, categoryData) => {
    const response = await fetch(
      `${API_BASE_URL}/api/categories/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update category");
    }

    return data;
  },

  // Delete Category (Soft Delete)
  deleteCategory: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/categories/${id}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete category");
    }

    return data;
  },

  // Restore Category
  restoreCategory: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/categories/${id}/restore`,
      { method: "PATCH" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to restore category");
    }

    return data;
  },

  // =========================
  // CLOUDINARY UPLOAD API
  // =========================

  // Upload Product Image to Cloudinary
  uploadProductImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to upload image");
    }

    return data;
  },

  // =========================
  // ORDERS API
  // =========================

  // Get All Orders (Admin)
  getOrders: async (params = {}) => {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
      `${API_BASE_URL}/api/orders${query ? `?${query}` : ""}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch orders");
    }

    return data;
  },
      // Create Customer Order
  createOrder: async (orderData) => {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to place order");
    }

    return data;
  },
  // Get Order Statistics
  getOrderStats: async () => {
    const response = await fetch(
      `${API_BASE_URL}/api/orders/stats`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch order statistics");
    }

    return data;
  },

  // Get Order Details
  getOrderById: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/orders/${id}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch order details");
    }

    return data;
  },

  // Update Order Status
  updateOrderStatus: async (id, status) => {
    const response = await fetch(
      `${API_BASE_URL}/api/orders/${id}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update order status");
    }

    return data;
  },

};

export default api;
