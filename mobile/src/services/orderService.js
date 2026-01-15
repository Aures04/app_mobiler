import apiClient from './apiClient';

export const orderService = {
  // Create order
  createOrder: async (orderData) => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  // Get my orders
  getMyOrders: async (params = {}) => {
    const { page = 1, limit = 10, status } = params;
    let url = `/orders/my-orders?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    
    const response = await apiClient.get(url);
    return response.data;
  },

  // Get order by ID
  getOrderById: async (orderId) => {
    const response = await apiClient.get(`/orders/${orderId}`);
    return response.data;
  },

  // Pay order
  payOrder: async (orderId, paymentData) => {
    const response = await apiClient.post(`/orders/${orderId}/pay`, paymentData);
    return response.data;
  },

  // Confirm delivery
  confirmDelivery: async (orderId) => {
    const response = await apiClient.put(`/orders/${orderId}/confirm-delivery`);
    return response.data;
  },

  // Get seller orders
  getSellerOrders: async (params = {}) => {
    const { page = 1, limit = 10, status } = params;
    let url = `/orders/seller-orders?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    
    const response = await apiClient.get(url);
    return response.data;
  },

  // Update order status (seller only)
  updateOrderStatus: async (orderId, status) => {
    const response = await apiClient.put(`/orders/${orderId}/status`, { status });
    return response.data;
  },

  // Cancel order
  cancelOrder: async (orderId, reason) => {
    const response = await apiClient.put(`/orders/${orderId}/cancel`, { reason });
    return response.data;
  },

  // Request refund
  requestRefund: async (orderId, reason) => {
    const response = await apiClient.post(`/orders/${orderId}/refund`, { reason });
    return response.data;
  },

  // Track order
  trackOrder: async (orderId) => {
    const response = await apiClient.get(`/orders/${orderId}/track`);
    return response.data;
  },
};
