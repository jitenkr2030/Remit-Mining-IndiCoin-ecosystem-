import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { BillPayment, BillBiller } from '../../types';
import { billPaymentService } from '../../services/billPaymentService';

export const fetchBillPayments = createAsyncThunk(
  'billPayment/fetchBillPayments',
  async ({ page = 1, limit = 20 }: { page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      return await billPaymentService.getBillPayments(page, limit);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch bill payments');
    }
  }
);

export const fetchBillers = createAsyncThunk(
  'billPayment/fetchBillers',
  async (category: string, { rejectWithValue }) => {
    try {
      return await billPaymentService.getBillers(category);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch billers');
    }
  }
);

interface BillPaymentState {
  payments: BillPayment[];
  billers: BillBiller[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const initialState: BillPaymentState = {
  payments: [],
  billers: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: true,
  },
};

const billPaymentSlice = createSlice({
  name: 'billPayment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBillPayments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBillPayments.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.pagination.page === 1) {
          state.payments = action.payload.data;
        } else {
          state.payments = [...state.payments, ...action.payload.data];
        }
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBillPayments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchBillers.fulfilled, (state, action) => {
        state.billers = action.payload;
      });
  },
});

export const { clearError } = billPaymentSlice.actions;
export default billPaymentSlice.reducer;