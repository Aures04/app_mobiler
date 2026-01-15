import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../services/apiClient';

// Async thunks
export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/orders', orderData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de création de commande'
      );
    }
  }
);

export const getMyOrders = createAsyncThunk(
  'orders/getMyOrders',
  async ({ page = 1, status }, { rejectWithValue }) => {
    try {
      let url = `/orders/my-orders?page=${page}`;
      if (status) url += `&status=${status}`;
      
      const response = await apiClient.get(url);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de chargement des commandes'
      );
    }
  }
);

export const getOrderById = createAsyncThunk(
  'orders/getOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de chargement de la commande'
      );
    }
  }
);

export const payOrder = createAsyncThunk(
  'orders/payOrder',
  async ({ orderId, paymentMethod, installments }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/orders/${orderId}/pay`, {
        paymentMethod,
        installments,
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de paiement'
      );
    }
  }
);

export const confirmDelivery = createAsyncThunk(
  'orders/confirmDelivery',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await apiClient.put(`/orders/${orderId}/confirm-delivery`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de confirmation de livraison'
      );
    }
  }
);

export const getSellerOrders = createAsyncThunk(
  'orders/getSellerOrders',
  async ({ page = 1, status }, { rejectWithValue }) => {
    try {
      let url = `/orders/seller-orders?page=${page}`;
      if (status) url += `&status=${status}`;
      
      const response = await apiClient.get(url);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de chargement des commandes vendeur'
      );
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put(`/orders/${orderId}/status`, { status });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de mise à jour du statut'
      );
    }
  }
);

const initialState = {
  orders: [],
  currentOrder: null,
  sellerOrders: [],
  loading: false,
  error: null,
  paymentLoading: false,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
  sellerPagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    updateOrderInList: (state, action) => {
      const updatedOrder = action.payload;
      const index = state.orders.findIndex(order => order._id === updatedOrder._id);
      if (index !== -1) {
        state.orders[index] = updatedOrder;
      }
      // Mettre à jour aussi la commande courante si c'est la même
      if (state.currentOrder?._id === updatedOrder._id) {
        state.currentOrder = updatedOrder;
      }
    },
  },
  extraReducers: (builder) => {
    // Create Order
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
        state.currentOrder = action.payload;
        state.error = null;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get My Orders
    builder
      .addCase(getMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(getMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get Order By ID
    builder
      .addCase(getOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.error = null;
      })
      .addCase(getOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Pay Order
    builder
      .addCase(payOrder.pending, (state) => {
        state.paymentLoading = true;
        state.error = null;
      })
      .addCase(payOrder.fulfilled, (state, action) => {
        state.paymentLoading = false;
        const updatedOrder = action.payload.order;
        
        // Mettre à jour la commande dans la liste
        const index = state.orders.findIndex(order => order._id === updatedOrder._id);
        if (index !== -1) {
          state.orders[index] = updatedOrder;
        }
        
        // Mettre à jour la commande courante
        if (state.currentOrder?._id === updatedOrder._id) {
          state.currentOrder = updatedOrder;
        }
        
        state.error = null;
      })
      .addCase(payOrder.rejected, (state, action) => {
        state.paymentLoading = false;
        state.error = action.payload;
      });

    // Confirm Delivery
    builder
      .addCase(confirmDelivery.fulfilled, (state, action) => {
        const updatedOrder = action.payload.order;
        
        // Mettre à jour la commande dans la liste
        const index = state.orders.findIndex(order => order._id === updatedOrder._id);
        if (index !== -1) {
          state.orders[index] = updatedOrder;
        }
        
        // Mettre à jour la commande courante
        if (state.currentOrder?._id === updatedOrder._id) {
          state.currentOrder = updatedOrder;
        }
      });

    // Get Seller Orders
    builder
      .addCase(getSellerOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSellerOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.sellerOrders = action.payload.orders;
        state.sellerPagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(getSellerOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update Order Status
    builder
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const updatedOrder = action.payload.order;
        
        // Mettre à jour dans les commandes vendeur
        const sellerIndex = state.sellerOrders.findIndex(order => order._id === updatedOrder._id);
        if (sellerIndex !== -1) {
          state.sellerOrders[sellerIndex] = updatedOrder;
        }
      });
  },
});

export const { 
  clearError, 
  setCurrentOrder, 
  clearCurrentOrder, 
  updateOrderInList 
} = ordersSlice.actions;
export default ordersSlice.reducer;