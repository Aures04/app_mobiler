import apiClient from './apiClient';

export const productService = {
  // Get all products
  getAllProducts: async (params = {}) => {
    const { page = 1, limit = 10, category, search, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    let url = `/products?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    
    if (category) url += `&category=${category}`;
    if (search) url += `&search=${search}`;
    
    const response = await apiClient.get(url);
    return response.data;
  },

  // Get product by ID
  getProductById: async (productId) => {
    const response = await apiClient.get(`/products/${productId}`);
    return response.data;
  },

  // Get seller products
  getSellerProducts: async (sellerId, params = {}) => {
    const { page = 1, limit = 10 } = params;
    const response = await apiClient.get(`/products/seller/${sellerId}?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Create product (seller only)
  createProduct: async (productData) => {
    const response = await apiClient.post('/products', productData);
    return response.data;
  },

  // Update product (seller only)
  updateProduct: async (productId, productData) => {
    const response = await apiClient.put(`/products/${productId}`, productData);
    return response.data;
  },

  // Delete product (seller only)
  deleteProduct: async (productId) => {
    const response = await apiClient.delete(`/products/${productId}`);
    return response.data;
  },

  // Search products
  searchProducts: async (query, params = {}) => {
    const { page = 1, limit = 10, category } = params;
    let url = `/products?search=${query}&page=${page}&limit=${limit}`;
    if (category) url += `&category=${category}`;
    
    const response = await apiClient.get(url);
    return response.data;
  },

  // Get products by category
  getProductsByCategory: async (category, params = {}) => {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const response = await apiClient.get(
      `/products?category=${category}&page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`
    );
    return response.data;
  },
};
