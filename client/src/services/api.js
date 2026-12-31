const API_BASE_URL = "http://localhost:5001";

const api = {
  // Get all products
  getProducts: async () => {
    const response = await fetch(`${API_BASE_URL}/api/products`);

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    return response.json();
  },

  // Get all categories
  getCategories: async () => {
    const response = await fetch(`${API_BASE_URL}/api/categories`);

    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }

    return response.json();
  },
  // Create new product
  createProduct: async (productData) => {
    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create product");
    }

    return data;
  },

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
  // Update Product
  updateProduct: async (id, productData) => {
    const response = await fetch(
      `${API_BASE_URL}/api/products/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to update product"
      );
    }

    return data;
  },

  // Delete Product (Soft Delete)
  deleteProduct: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/products/${id}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to delete product"
      );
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
      {
        method: "PATCH",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to restore product");
    }

    return data;
  },

};

export default api;
