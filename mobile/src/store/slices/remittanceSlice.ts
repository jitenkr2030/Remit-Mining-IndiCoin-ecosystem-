import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RemittanceTransaction, ExchangeRate, CurrencyConversion, RemittanceForm } from '../../types';
import { remittanceService } from '../../services/remittanceService';
import { showMessage } from 'react-native-flash-message';

export const fetchExchangeRates = createAsyncThunk(
  'remittance/fetchExchangeRates',
  async (fromCurrency: string, { rejectWithValue }) => {
    try {
      const rates = await remittanceService.getExchangeRates(fromCurrency);
      return rates;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch exchange rates');
    }
  }
);

export const sendRemittance = createAsyncThunk(
  'remittance/sendRemittance',
  async (formData: RemittanceForm, { rejectWithValue }) => {
    try {
      const response = await remittanceService.sendRemittance(formData);
      showMessage({
        message: 'Remittance sent successfully',
        type: 'success',
        icon: 'success',
      });
      return response;
    } catch (error: any) {
      showMessage({
        message: error.message || 'Failed to send remittance',
        type: 'error',
        icon: 'error',
      });
      return rejectWithValue(error.message || 'Failed to send remittance');
    }
  }
);

export const fetchRemittanceHistory = createAsyncThunk(
  'remittance/fetchRemittanceHistory',
  async ({ page = 1, limit = 20 }: { page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await remittanceService.getRemittanceHistory(page, limit);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch remittance history');
    }
  }
);

interface RemittanceState {
  exchangeRates: Record<string, ExchangeRate>;
  currencyConversions: Record<string, CurrencyConversion>;
  remittances: RemittanceTransaction[];
  isLoading: boolean;
  isCalculating: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  selectedCurrency: string;
  calculationResult: CurrencyConversion | null;
}

const initialState: RemittanceState = {
  exchangeRates: {},
  currencyConversions: {},
  remittances: [],
  isLoading: false,
  isCalculating: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: true,
  },
  selectedCurrency: 'USD',
  calculationResult: null,
};

const remittanceSlice = createSlice({
  name: 'remittance',
  initialState,
  reducers: {
    setSelectedCurrency: (state, action: PayloadAction<string>) => {
      state.selectedCurrency = action.payload;
    },
    setCalculationResult: (state, action: PayloadAction<CurrencyConversion | null>) => {
      state.calculationResult = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExchangeRates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchExchangeRates.fulfilled, (state, action) => {
        state.isLoading = false;
        action.payload.forEach(rate => {
          state.exchangeRates[`${rate.from_currency}_${rate.to_currency}`] = rate;
        });
      })
      .addCase(fetchExchangeRates.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(sendRemittance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendRemittance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.remittances.unshift(action.payload);
      })
      .addCase(sendRemittance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedCurrency, setCalculationResult, clearError } = remittanceSlice.actions;
export default remittanceSlice.reducer;