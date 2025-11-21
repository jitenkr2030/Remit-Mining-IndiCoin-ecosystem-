import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InsurancePolicy } from '../../types';

interface InsuranceState {
  policies: InsurancePolicy[];
  isLoading: boolean;
  error: string | null;
}

const initialState: InsuranceState = {
  policies: [],
  isLoading: false,
  error: null,
};

const insuranceSlice = createSlice({
  name: 'insurance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { clearError } = insuranceSlice.actions;
export default insuranceSlice.reducer;