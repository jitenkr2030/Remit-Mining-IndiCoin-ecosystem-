import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Investment, SIP } from '../../types';
import { investmentService } from '../../services/investmentService';

export const fetchInvestments = createAsyncThunk(
  'investment/fetchInvestments',
  async (_, { rejectWithValue }) => {
    try {
      return await investmentService.getInvestments();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch investments');
    }
  }
);

interface InvestmentState {
  investments: Investment[];
  sips: SIP[];
  isLoading: boolean;
  error: string | null;
}

const initialState: InvestmentState = {
  investments: [],
  sips: [],
  isLoading: false,
  error: null,
};

const investmentSlice = createSlice({
  name: 'investment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvestments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInvestments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.investments = action.payload;
      })
      .addCase(fetchInvestments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = investmentSlice.actions;
export default investmentSlice.reducer;