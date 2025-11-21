import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Agent } from '../../types';
import { agentService } from '../../services/agentService';

export const fetchNearbyAgents = createAsyncThunk(
  'agent/fetchNearbyAgents',
  async ({ latitude, longitude, radius = 10 }: { latitude: number; longitude: number; radius?: number }, { rejectWithValue }) => {
    try {
      return await agentService.getNearbyAgents(latitude, longitude, radius);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch nearby agents');
    }
  }
);

interface AgentState {
  agents: Agent[];
  selectedAgent: Agent | null;
  isLoading: boolean;
  error: string | null;
  userLocation: { latitude: number; longitude: number } | null;
}

const initialState: AgentState = {
  agents: [],
  selectedAgent: null,
  isLoading: false,
  error: null,
  userLocation: null,
};

const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    setSelectedAgent: (state, action: PayloadAction<Agent | null>) => {
      state.selectedAgent = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyAgents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNearbyAgents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.agents = action.payload;
      })
      .addCase(fetchNearbyAgents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedAgent, clearError } = agentSlice.actions;
export default agentSlice.reducer;