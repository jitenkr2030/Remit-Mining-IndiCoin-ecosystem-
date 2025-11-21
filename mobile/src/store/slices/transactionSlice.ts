import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Transaction, RemittanceTransaction } from '../../types';
import { transactionService } from '../../services/transactionService';
import { showMessage } from 'react-native-flash-message';

export const fetchTransactions = createAsyncThunk(
  'transaction/fetchTransactions',
  async ({ page = 1, limit = 20, type }: { page?: number; limit?: number; type?: string }, { rejectWithValue }) => {
    try {
      const response = await transactionService.getTransactions(page, limit, type);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch transactions');
    }
  }
);

export const fetchTransactionDetails = createAsyncThunk(
  'transaction/fetchTransactionDetails',
  async (transactionId: string, { rejectWithValue }) => {
    try {
      const transaction = await transactionService.getTransactionDetails(transactionId);
      return transaction;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch transaction details');
    }
  }
);

interface TransactionState {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const initialState: TransactionState = {
  transactions: [],
  selectedTransaction: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: true,
  },
};

const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    setSelectedTransaction: (state, action: PayloadAction<Transaction | null>) => {
      state.selectedTransaction = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions.unshift(action.payload);
    },
    updateTransaction: (state, action: PayloadAction<Transaction>) => {
      const index = state.transactions.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.transactions[index] = action.payload;
      }
    },
    resetTransactions: (state) => {
      state.transactions = [];
      state.selectedTransaction = null;
      state.pagination = {
        page: 1,
        limit: 20,
        total: 0,
        hasMore: true,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.pagination.page === 1) {
          state.transactions = action.payload.data;
        } else {
          state.transactions = [...state.transactions, ...action.payload.data];
        }
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchTransactionDetails.fulfilled, (state, action) => {
        state.selectedTransaction = action.payload;
      });
  },
});

export const { setSelectedTransaction, clearError, addTransaction, updateTransaction, resetTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;