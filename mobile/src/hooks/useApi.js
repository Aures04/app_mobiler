import { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/apiClient';

export const useApi = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    method = 'GET',
    body = null,
    headers = {},
    immediate = true,
    onSuccess = null,
    onError = null,
  } = options;

  const execute = useCallback(async (requestOptions = {}) => {
    setLoading(true);
    setError(null);

    try {
      const config = {
        method: requestOptions.method || method,
        url: requestOptions.url || url,
        data: requestOptions.body || body,
        headers: {
          ...headers,
          ...requestOptions.headers,
        },
      };

      const response = await apiClient(config);
      const result = response.data;

      setData(result);
      
      if (onSuccess) {
        onSuccess(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Une erreur est survenue';
      setError(errorMessage);
      
      if (onError) {
        onError(err);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, method, body, headers, onSuccess, onError]);

  useEffect(() => {
    if (immediate && url) {
      execute();
    }
  }, [execute, immediate, url]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
};

export const usePaginatedApi = (url, options = {}) => {
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const {
    data,
    loading,
    error,
    execute,
    reset,
  } = useApi(url, {
    ...options,
    immediate: false,
  });

  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return;

    try {
      const response = await execute({
        ...options,
        url: `${url}?page=${page}`,
      });

      if (response.pagination) {
        setHasMore(page < response.pagination.pages);
      }
    } catch (err) {
      // Error handled by useApi
    }
  }, [url, page, hasMore, loading, execute, options]);

  const refresh = useCallback(() => {
    setPage(1);
    setHasMore(true);
    reset();
    execute();
  }, [execute, reset]);

  useEffect(() => {
    if (page === 1) {
      execute();
    }
  }, [execute, page]);

  return {
    data,
    loading,
    error,
    hasMore,
    page,
    loadMore,
    refresh,
    setPage,
  };
};
