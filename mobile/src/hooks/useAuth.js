import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  loginUser,
  registerUser,
  logoutUser,
  loadUser,
  clearError,
} from '../redux/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const {
    user,
    isAuthenticated,
    loading,
    error,
    accessToken,
  } = useSelector((state) => state.auth);

  const login = useCallback(
    (credentials) => dispatch(loginUser(credentials)),
    [dispatch]
  );

  const register = useCallback(
    (userData) => dispatch(registerUser(userData)),
    [dispatch]
  );

  const logout = useCallback(
    () => dispatch(logoutUser()),
    [dispatch]
  );

  const loadUserData = useCallback(
    () => dispatch(loadUser()),
    [dispatch]
  );

  const clearAuthError = useCallback(
    () => dispatch(clearError()),
    [dispatch]
  );

  const hasRole = useCallback(
    (role) => user?.role === role,
    [user]
  );

  const isBuyer = useCallback(
    () => user?.role === 'buyer',
    [user]
  );

  const isSeller = useCallback(
    () => user?.role === 'seller',
    [user]
  );

  const isAdmin = useCallback(
    () => user?.role === 'admin',
    [user]
  );

  return {
    // State
    user,
    isAuthenticated,
    loading,
    error,
    accessToken,

    // Actions
    login,
    register,
    logout,
    loadUserData,
    clearAuthError,

    // Helpers
    hasRole,
    isBuyer,
    isSeller,
    isAdmin,
  };
};
