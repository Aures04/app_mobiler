import apiClient from './apiClient';

export const cartService = {
  // Get cart
  getCart: async () => {
    const response = await apiClient.get('/cart');
    return response.data;
  },

  // Add item to cart
  addToCart: async (productId, quantity = 1) => {
    const response = await apiClient.post('/cart/add', { productId, quantity });
    return response.data;
  },

  // Remove item from cart
  removeFromCart: async (productId) => {
    const response = await apiClient.delete(`/cart/${productId}`);
    return response.data;
  },

  // Update cart item quantity
  updateCartItem: async (productId, quantity) => {
    const response = await apiClient.put(`/cart/${productId}`, { quantity });
    return response.data;
  },

  // Clear cart
  clearCart: async () => {
    const response = await apiClient.delete('/cart');
    return response.data;
  },

  // Apply promo code
  applyPromoCode: async (promoCode) => {
    const response = await apiClient.post('/cart/promo', { promoCode });
    return response.data;
  },

  // Remove promo code
  removePromoCode: async () => {
    const response = await apiClient.delete('/cart/promo');
    return response.data;
  },
};
