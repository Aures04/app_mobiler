import apiClient from './apiClient';

export const walletService = {
  // Get wallet
  getWallet: async () => {
    const response = await apiClient.get('/wallet');
    return response.data;
  },

  // Get transaction history
  getTransactionHistory: async (params = {}) => {
    const { page = 1, limit = 10, type } = params;
    let url = `/wallet/transactions?page=${page}&limit=${limit}`;
    if (type) url += `&type=${type}`;
    
    const response = await apiClient.get(url);
    return response.data;
  },

  // Deposit funds
  depositFunds: async (depositData) => {
    const response = await apiClient.post('/wallet/deposit', depositData);
    return response.data;
  },

  // Withdraw funds
  withdrawFunds: async (withdrawData) => {
    const response = await apiClient.post('/wallet/withdraw', withdrawData);
    return response.data;
  },

  // Transfer funds
  transferFunds: async (transferData) => {
    const response = await apiClient.post('/wallet/transfer', transferData);
    return response.data;
  },

  // Get mobile money operators
  getMobileMoneyOperators: async () => {
    const response = await apiClient.get('/wallet/operators');
    return response.data;
  },

  // Initiate mobile money payment
  initiateMobileMoneyPayment: async (paymentData) => {
    const response = await apiClient.post('/wallet/mobile-money/pay', paymentData);
    return response.data;
  },

  // Verify mobile money payment
  verifyMobileMoneyPayment: async (transactionId) => {
    const response = await apiClient.post('/wallet/mobile-money/verify', { transactionId });
    return response.data;
  },
};
