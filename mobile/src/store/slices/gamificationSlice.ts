import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { GamificationProfile, Badge, Achievement } from '../../types';
import { gamificationService } from '../../services/gamificationService';

export const fetchGamificationProfile = createAsyncThunk(
  'gamification/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await gamificationService.getProfile();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch gamification profile');
    }
  }
);

export const redeemPoints = createAsyncThunk(
  'gamification/redeemPoints',
  async (points: number, { rejectWithValue }) => {
    try {
      return await gamificationService.redeemPoints(points);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to redeem points');
    }
  }
);

interface GamificationState {
  profile: GamificationProfile | null;
  badges: Badge[];
  achievements: Achievement[];
  isLoading: boolean;
  error: string | null;
  pointsHistory: any[];
}

const initialState: GamificationState = {
  profile: null,
  badges: [],
  achievements: [],
  isLoading: false,
  error: null,
  pointsHistory: [],
};

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGamificationProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGamificationProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(fetchGamificationProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = gamificationSlice.actions;
export default gamificationSlice.reducer;