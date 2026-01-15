// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  
  // Products
  PRODUCTS: {
    GET_ALL: '/products',
    GET_BY_ID: '/products/:id',
    GET_SELLER_PRODUCTS: '/products/seller/:sellerId',
    CREATE: '/products',
    UPDATE: '/products/:id',
    DELETE: '/products/:id',
    SEARCH: '/products/search',
  },
  
  // Cart
  CART: {
    GET: '/cart',
    ADD: '/cart/add',
    REMOVE: '/cart/:id',
    UPDATE: '/cart/:id',
    CLEAR: '/cart',
    APPLY_PROMO: '/cart/promo',
    REMOVE_PROMO: '/cart/promo',
  },
  
  // Orders
  ORDERS: {
    CREATE: '/orders',
    GET_MY_ORDERS: '/orders/my-orders',
    GET_BY_ID: '/orders/:id',
    PAY: '/orders/:id/pay',
    CONFIRM_DELIVERY: '/orders/:id/confirm-delivery',
    GET_SELLER_ORDERS: '/orders/seller-orders',
    UPDATE_STATUS: '/orders/:id/status',
    CANCEL: '/orders/:id/cancel',
    REQUEST_REFUND: '/orders/:id/refund',
    TRACK: '/orders/:id/track',
  },
  
  // Wallet
  WALLET: {
    GET: '/wallet',
    GET_TRANSACTIONS: '/wallet/transactions',
    DEPOSIT: '/wallet/deposit',
    WITHDRAW: '/wallet/withdraw',
    TRANSFER: '/wallet/transfer',
    GET_OPERATORS: '/wallet/operators',
    MOBILE_MONEY_PAY: '/wallet/mobile-money/pay',
    MOBILE_MONEY_VERIFY: '/wallet/mobile-money/verify',
  },
};

// API Status Codes
export const API_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
};
