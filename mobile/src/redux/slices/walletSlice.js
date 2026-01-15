import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../services/apiClient';

// Async thunks
export const getWallet = createAsyncThunk(
  'wallet/getWallet',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/wallet');
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de chargement du wallet'
      );
    }
  }
);

export const getTransactionHistory = createAsyncThunk(
  'wallet/getTransactionHistory',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/wallet/transactions?page=${page}&limit=${limit}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de chargement des transactions'
      );
    }
  }
);

export const depositFunds = createAsyncThunk(
  'wallet/depositFunds',
  async ({ amount, method, phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/wallet/deposit', {
        amount,
        method,
        phoneNumber,
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de dépôt'
      );
    }
  }
);

export const withdrawFunds = createAsyncThunk(
  'wallet/withdrawFunds',
  async ({ amount, method, phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/wallet/withdraw', {
        amount,
        method,
        phoneNumber,
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de retrait'
      );
    }
  }
);

export const transferFunds = createAsyncThunk(
  'wallet/transferFunds',
  async ({ recipientEmail, amount, description }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/wallet/transfer', {
        recipientEmail,
        amount,
        description,
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur de transfert'
      );
    }
  }
);

const initialState = {
  balance: 0,
  transactions: [],
  loading: false,
  error: null,
  depositLoading: false,
  withdrawLoading: false,
  transferLoading: false,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateBalance: (state, action) => {
      state.balance = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Get Wallet
    builder
      .addCase(getWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWallet.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = action.payload.balance;
        state.error = null;
      })
      .addCase(getWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get Transaction History
    builder
      .addCase(getTransactionHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTransactionHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(getTransactionHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Deposit Funds
    builder
      .addCase(depositFunds.pending, (state) => {
        state.depositLoading = true;
        state.error = null;
      })
      .addCase(depositFunds.fulfilled, (state, action) => {
        state.depositLoading = false;
        state.balance = action.payload.balance;
        state.transactions.unshift(action.payload.transaction);
        state.error = null;
      })
      .addCase(depositFunds.rejected, (state, action) => {
        state.depositLoading = false;
        state.error = action.payload;
      });

    // Withdraw Funds
    builder
      .addCase(withdrawFunds.pending, (state) => {
        state.withdrawLoading = true;
        state.error = null;
      })
      .addCase(withdrawFunds.fulfilled, (state, action) => {
        state.withdrawLoading = false;
        state.balance = action.payload.balance;
        state.transactions.unshift(action.payload.transaction);
        state.error = null;
      })
      .addCase(withdrawFunds.rejected, (state, action) => {
        state.withdrawLoading = false;
        state.error = action.payload;
      });

    // Transfer Funds
    builder
      .addCase(transferFunds.pending, (state) => {
        state.transferLoading = true;
        state.error = null;
      })
      .addCase(transferFunds.fulfilled, (state, action) => {
        state.transferLoading = false;
        state.balance = action.payload.balance;
        state.transactions.unshift(action.payload.transaction);
        state.error = null;
      })
      .addCase(transferFunds.rejected, (state, action) => {
        state.transferLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, updateBalance } = walletSlice.actions;
export default walletSlice.reducer;
