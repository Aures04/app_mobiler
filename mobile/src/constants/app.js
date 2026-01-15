// App Constants
export const APP_CONFIG = {
  NAME: 'Marketplace',
  VERSION: '1.0.0',
  DESCRIPTION: 'Application marketplace avec wallet intégré',
  
  // API Configuration
  API_BASE_URL: __DEV__ 
    ? 'http://localhost:5000/api' 
    : 'https://your-production-api.com/api',
  
  // App Configuration
  DEFAULT_LANGUAGE: 'fr',
  DEFAULT_CURRENCY: 'XOF',
  
  // Storage Keys
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'accessToken',
    REFRESH_TOKEN: 'refreshToken',
    USER_DATA: 'userData',
    CART_DATA: 'cartData',
    APP_LANGUAGE: 'appLanguage',
    ONBOARDING_COMPLETED: 'onboardingCompleted',
    BIOMETRIC_ENABLED: 'biometricEnabled',
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 50,
  },
  
  // Image Configuration
  IMAGES: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    QUALITY: 0.8,
  },
  
  // Validation
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 6,
    PHONE_MAX_LENGTH: 15,
    NAME_MAX_LENGTH: 50,
    DESCRIPTION_MAX_LENGTH: 500,
  },
  
  // Timeouts
  TIMEOUTS: {
    API_REQUEST: 30000, // 30 seconds
    AUTO_LOGOUT: 24 * 60 * 60 * 1000, // 24 hours
    TOAST_DURATION: 3000, // 3 seconds
  },
};

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

// Payment Methods
export const PAYMENT_METHODS = {
  WALLET: 'wallet',
  MOBILE_MONEY: 'mobile_money',
  CREDIT_CARD: 'credit_card',
  BANK_TRANSFER: 'bank_transfer',
};

// Mobile Money Operators
export const MOBILE_MONEY_OPERATORS = {
  MOOV: 'moov',
  MTN: 'mtn',
  CELTIS: 'celtis',
  ORANGE: 'orange',
  WAVE: 'wave',
};

// User Roles
export const USER_ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
};

// Product Categories
export const PRODUCT_CATEGORIES = [
  'Électronique',
  'Mode & Vêtements',
  'Maison & Jardin',
  'Sports & Loisirs',
  'Livres & Médias',
  'Automobile',
  'Santé & Beauté',
  'Alimentation',
  'Services',
  'Autres',
];

// Transaction Types
export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  TRANSFER: 'transfer',
  PAYMENT: 'payment',
  REFUND: 'refund',
  COMMISSION: 'commission',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  ORDER_STATUS: 'order_status',
  PAYMENT: 'payment',
  PROMOTION: 'promotion',
  SYSTEM: 'system',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erreur de connexion. Veuillez vérifier votre réseau.',
  SERVER_ERROR: 'Erreur serveur. Veuillez réessayer plus tard.',
  UNAUTHORIZED: 'Session expirée. Veuillez vous reconnecter.',
  FORBIDDEN: 'Accès non autorisé.',
  NOT_FOUND: 'Ressource introuvable.',
  VALIDATION_ERROR: 'Erreur de validation des données.',
  GENERIC_ERROR: 'Une erreur est survenue. Veuillez réessayer.',
};
