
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
};

export default api;
