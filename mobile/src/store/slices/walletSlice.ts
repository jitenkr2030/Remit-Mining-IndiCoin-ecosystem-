import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Wallet, IndiCoinWallet, INRWallet, SavingsWallet, InvestmentWallet, InsuranceWallet, Transaction } from '../../types';
import { walletService } from '../../services/walletService';
import { showMessage } from 'react-native-flash-message';

// Async thunks
export const fetchWallets = createAsyncThunk(
  'wallet/fetchWallets',
  async (_, { rejectWithValue }) => {
    try {
      const wallets = await walletService.getWallets();
      return wallets;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch wallets');
    }
  }
);

export const createWallet = createAsyncThunk(
  'wallet/createWallet',
  async (walletType: 'indicoin' | 'inr' | 'savings' | 'investment' | 'insurance', { rejectWithValue }) => {
    try {
      const wallet = await walletService.createWallet(walletType);
      showMessage({
        message: `${walletType} wallet created successfully`,
        type: 'success',
        icon: 'success',
      });
      return wallet;
    } catch (error: any) {
      showMessage({
        message: error.message || 'Failed to create wallet',
        type: 'error',
        icon: 'error',
      });
      return rejectWithValue(error.message || 'Failed to create wallet');
    }
  }
);

export const refreshWalletBalance = createAsyncThunk(
  'wallet/refreshWalletBalance',
  async (walletId: string, { rejectWithValue }) => {
    try {
      const wallet = await walletService.refreshBalance(walletId);
      return wallet;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to refresh balance');
    }
  }
);

export const fetchTransactionHistory = createAsyncThunk(
  'wallet/fetchTransactionHistory',
  async ({ walletId, page = 1, limit = 20 }: { walletId: string; page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await walletService.getTransactionHistory(walletId, page, limit);
      return { walletId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch transaction history');
    }
  }
);

export const transferFunds = createAsyncThunk(
  'wallet/transferFunds',
  async ({
    fromWalletId,
    toWalletId,
    amount,
    currency,
    description,
  }: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    currency: string;
    description?: string;
  }, { rejectWithValue }) => {
    try {
      const transaction = await walletService.transferFunds({
        fromWalletId,
        toWalletId,
        amount,
        currency,
        description,
      });
      showMessage({
        message: 'Transfer completed successfully',
        type: 'success',
        icon: 'success',
      });
      return transaction;
    } catch (error: any) {
      showMessage({
        message: error.message || 'Transfer failed',
        type: 'error',
        icon: 'error',
      });
      return rejectWithValue(error.message || 'Transfer failed');
    }
  }
);

export const exchangeCurrency = createAsyncThunk(
  'wallet/exchangeCurrency',
  async ({
    fromWalletId,
    toWalletId,
    amount,
    exchangeRate,
    currencyPair,
  }: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    exchangeRate: number;
    currencyPair: string;
  }, { rejectWithValue }) => {
    try {
      const transaction = await walletService.exchangeCurrency({
        fromWalletId,
        toWalletId,
        amount,
        exchangeRate,
        currencyPair,
      });
      showMessage({
        message: 'Currency exchange completed',
        type: 'success',
        icon: 'success',
      });
      return transaction;
    } catch (error: any) {
      showMessage({
        message: error.message || 'Exchange failed',
        type: 'error',
        icon: 'error',
      });
      return rejectWithValue(error.message || 'Exchange failed');
    }
  }
);

export const generateQRCode = createAsyncThunk(
  'wallet/generateQRCode',
  async ({ walletId, amount }: { walletId: string; amount?: number }, { rejectWithValue }) => {
    try {
      const qrCode = await walletService.generateQRCode(walletId, amount);
      return qrCode;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate QR code');
    }
  }
);

export const scanQRCode = createAsyncThunk(
  'wallet/scanQRCode',
  async ({ qrData }: { qrData: string }, { rejectWithValue }) => {
    try {
      const result = await walletService.scanQRCode(qrData);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Invalid QR code');
    }
  }
);

interface WalletState {
  wallets: Wallet[];
  selectedWallet: Wallet | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  transactionHistory: Record<string, { transactions: Transaction[]; hasMore: boolean; page: number }>;
  totalBalance: number;
  currencyBreakdown: Record<string, number>;
  recentTransactions: Transaction[];
  qrCodeData: string | null;
  lastSyncTime: string | null;
}

const initialState: WalletState = {
  wallets: [],
  selectedWallet: null,
  isLoading: false,
  isRefreshing: false,
  error: null,
  transactionHistory: {},
  totalBalance: 0,
  currencyBreakdown: {},
  recentTransactions: [],
  qrCodeData: null,
  lastSyncTime: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setSelectedWallet: (state, action: PayloadAction<Wallet | null>) => {
      state.selectedWallet = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateWalletBalance: (state, action: PayloadAction<{ walletId: string; balance: number }>) => {
      const wallet = state.wallets.find(w => w.id === action.payload.walletId);
      if (wallet) {
        wallet.balance = action.payload.balance;
        wallet.updated_at = new Date().toISOString();
      }
    },
    addWallet: (state, action: PayloadAction<Wallet>) => {
      state.wallets.push(action.payload);
    },
    removeWallet: (state, action: PayloadAction<string>) => {
      state.wallets = state.wallets.filter(w => w.id !== action.payload);
    },
    updateWallet: (state, action: PayloadAction<Wallet>) => {
      const index = state.wallets.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.wallets[index] = action.payload;
      }
    },
    setQRCodeData: (state, action: PayloadAction<string | null>) => {
      state.qrCodeData = action.payload;
    },
    updateTotalBalance: (state) => {
      state.totalBalance = state.wallets.reduce((total, wallet) => {
        if (wallet.currency === 'INR') {
          return total + wallet.balance;
        }
        return total;
      }, 0);
    },
    updateCurrencyBreakdown: (state) => {
      state.currencyBreakdown = {};
      state.wallets.forEach(wallet => {
        if (state.currencyBreakdown[wallet.currency]) {
          state.currencyBreakdown[wallet.currency] += wallet.balance;
        } else {
          state.currencyBreakdown[wallet.currency] = wallet.balance;
        }
      });
    },
    setRecentTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.recentTransactions = action.payload;
    },
    updateSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
    resetWalletState: (state) => {
      state.wallets = [];
      state.selectedWallet = null;
      state.transactionHistory = {};
      state.totalBalance = 0;
      state.currencyBreakdown = {};
      state.recentTransactions = [];
      state.qrCodeData = null;
      state.lastSyncTime = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch wallets
      .addCase(fetchWallets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWallets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets = action.payload;
        state.updateTotalBalance;
        state.updateCurrencyBreakdown;
        state.lastSyncTime = new Date().toISOString();
      })
      .addCase(fetchWallets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create wallet
      .addCase(createWallet.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createWallet.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload);
        state.updateTotalBalance;
        state.updateCurrencyBreakdown;
      })
      .addCase(createWallet.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Refresh wallet balance
      .addCase(refreshWalletBalance.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        state.updateTotalBalance;
        state.updateCurrencyBreakdown;
        state.lastSyncTime = new Date().toISOString();
      })
      
      // Fetch transaction history
      .addCase(fetchTransactionHistory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactionHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        const { walletId, transactions, hasMore, page } = action.payload;
        state.transactionHistory[walletId] = {
          transactions: page === 1 ? transactions : [...(state.transactionHistory[walletId]?.transactions || []), ...transactions],
          hasMore,
          page,
        };
      })
      .addCase(fetchTransactionHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Transfer funds
      .addCase(transferFunds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(transferFunds.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update wallet balances after transfer
        const transaction = action.payload;
        const fromWallet = state.wallets.find(w => w.id === transaction.wallet_id);
        if (fromWallet) {
          fromWallet.balance -= (transaction.amount + transaction.fee);
        }
        // The receiver wallet will be updated when we refresh or fetch transactions
        state.updateTotalBalance;
        state.updateCurrencyBreakdown;
      })
      .addCase(transferFunds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Exchange currency
      .addCase(exchangeCurrency.fulfilled, (state, action) => {
        const transaction = action.payload;
        const fromWallet = state.wallets.find(w => w.id === transaction.wallet_id);
        if (fromWallet) {
          fromWallet.balance -= (transaction.amount + transaction.fee);
        }
        state.updateTotalBalance;
        state.updateCurrencyBreakdown;
      })
      
      // Generate QR code
      .addCase(generateQRCode.fulfilled, (state, action) => {
        state.qrCodeData = action.payload;
      })
      
      // Scan QR code
      .addCase(scanQRCode.fulfilled, (state, action) => {
        // Handle QR code scan result
        // This might contain wallet address, amount, or other payment info
      });
  },
});

export const {
  setSelectedWallet,
  clearError,
  updateWalletBalance,
  addWallet,
  removeWallet,
  updateWallet,
  setQRCodeData,
  updateTotalBalance,
  updateCurrencyBreakdown,
  setRecentTransactions,
  updateSyncTime,
  resetWalletState,
} = walletSlice.actions;

export default walletSlice.reducer;