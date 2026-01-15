import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  addToCart,
  removeFromCart,
  updateCartItem,
  getCart,
  clearCart,
  clearError,
  addItemOffline,
  removeItemOffline,
  updateItemOffline,
} from '../redux/slices/cartSlice';

export const useCart = () => {
  const dispatch = useDispatch();
  const {
    items,
    totalAmount,
    totalItems,
    loading,
    error,
  } = useSelector((state) => state.cart);

  const addItem = useCallback(
    (productId, quantity = 1) => dispatch(addToCart({ productId, quantity })),
    [dispatch]
  );

  const removeItem = useCallback(
    (productId) => dispatch(removeFromCart(productId)),
    [dispatch]
  );

  const updateItem = useCallback(
    (productId, quantity) => dispatch(updateCartItem({ productId, quantity })),
    [dispatch]
  );

  const loadCart = useCallback(
    () => dispatch(getCart()),
    [dispatch]
  );

  const clearCartItems = useCallback(
    () => dispatch(clearCart()),
    [dispatch]
  );

  const clearCartError = useCallback(
    () => dispatch(clearError()),
    [dispatch]
  );

  // Offline methods
  const addItemOffline = useCallback(
    (product, quantity = 1) => dispatch(addItemOffline({ product, quantity })),
    [dispatch]
  );

  const removeItemOffline = useCallback(
    (productId) => dispatch(removeItemOffline(productId)),
    [dispatch]
  );

  const updateItemOffline = useCallback(
    (productId, quantity) => dispatch(updateItemOffline({ productId, quantity })),
    [dispatch]
  );

  const getItemQuantity = useCallback(
    (productId) => {
      const item = items.find(item => item.product._id === productId);
      return item ? item.quantity : 0;
    },
    [items]
  );

  const isInCart = useCallback(
    (productId) => {
      return items.some(item => item.product._id === productId);
    },
    [items]
  );

  const getTotalItems = useCallback(() => {
    return totalItems;
  },
  [totalItems]);

  const getTotalAmount = useCallback(() => {
    return totalAmount;
  },
  [totalAmount]);

  return {
    // State
    items,
    totalAmount,
    totalItems,
    loading,
    error,

    // Actions
    addItem,
    removeItem,
    updateItem,
    loadCart,
    clearCartItems,
    clearCartError,

    // Offline actions
    addItemOffline,
    removeItemOffline,
    updateItemOffline,

    // Helpers
    getItemQuantity,
    isInCart,
    getTotalItems,
    getTotalAmount,
  };
};
