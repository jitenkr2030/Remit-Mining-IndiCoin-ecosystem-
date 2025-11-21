import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { 
  MiningState, 
  MiningStats, 
  MiningConfig, 
  MiningSession, 
  MiningPool, 
  DeviceInfo, 
  MiningUser, 
  RewardHistory 
} from '../types/mining';

const initialState: MiningState = {
  isActive: false,
  stats: {
    totalHashes: 0,
    validHashes: 0,
    invalidHashes: 0,
    currentHashrate: 0,
    averageHashrate: 0,
    coinsEarned: 0,
    sessionStart: 0,
    uptime: 0,
  },
  config: {
    difficulty: 1000,
    targetHashes: 1000,
    maxCpuUsage: 5,
    batteryThreshold: 20,
    miningInterval: 1000,
    backgroundMining: true,
  },
  currentPool: null,
  session: null,
  deviceInfo: null,
  user: null,
  rewards: [],
  loading: false,
  error: null,
};

const miningSlice = createSlice({
  name: 'mining',
  initialState,
  reducers: {
    // Mining Control
    startMining: (state) => {
      state.isActive = true;
      state.stats.sessionStart = Date.now();
      state.session = {
        id: `session_${Date.now()}`,
        startTime: Date.now(),
        duration: 0,
        hashesCompleted: 0,
        coinsEarned: 0,
        deviceInfo: state.deviceInfo!,
      };
      state.error = null;
    },
    
    stopMining: (state) => {
      state.isActive = false;
      if (state.session) {
        state.session.endTime = Date.now();
        state.session.duration = state.session.endTime - state.session.startTime;
      }
    },

    // Statistics Updates
    updateHashrate: (state, action: PayloadAction<number>) => {
      state.stats.currentHashrate = action.payload;
      // Update average hashrate with exponential moving average
      if (state.stats.averageHashrate === 0) {
        state.stats.averageHashrate = action.payload;
      } else {
        state.stats.averageHashrate = (state.stats.averageHashrate * 0.9) + (action.payload * 0.1);
      }
    },

    incrementHashes: (state, action: PayloadAction<{ valid: boolean }>) => {
      state.stats.totalHashes += 1;
      if (action.payload.valid) {
        state.stats.validHashes += 1;
      } else {
        state.stats.invalidHashes += 1;
      }
      
      if (state.session) {
        state.session.hashesCompleted += 1;
      }
    },

    addCoins: (state, action: PayloadAction<number>) => {
      state.stats.coinsEarned += action.payload;
      if (state.session) {
        state.session.coinsEarned += action.payload;
      }
    },

    updateUptime: (state) => {
      if (state.isActive && state.stats.sessionStart > 0) {
        state.stats.uptime = Date.now() - state.stats.sessionStart;
      }
    },

    // Configuration
    updateConfig: (state, action: PayloadAction<Partial<MiningConfig>>) => {
      state.config = { ...state.config, ...action.payload };
    },

    setDifficulty: (state, action: PayloadAction<number>) => {
      state.config.difficulty = action.payload;
    },

    // Pool Management
    setCurrentPool: (state, action: PayloadAction<MiningPool>) => {
      state.currentPool = action.payload;
    },

    updatePoolStats: (state, action: PayloadAction<Partial<MiningPool>>) => {
      if (state.currentPool) {
        state.currentPool = { ...state.currentPool, ...action.payload };
      }
    },

    // Device Information
    setDeviceInfo: (state, action: PayloadAction<DeviceInfo>) => {
      state.deviceInfo = action.payload;
    },

    // User Management
    setUser: (state, action: PayloadAction<MiningUser>) => {
      state.user = action.payload;
    },

    updateUser: (state, action: PayloadAction<Partial<MiningUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },

    // Rewards
    addReward: (state, action: PayloadAction<RewardHistory>) => {
      state.rewards.unshift(action.payload);
      // Keep only last 100 rewards
      if (state.rewards.length > 100) {
        state.rewards = state.rewards.slice(0, 100);
      }
    },

    updateStreak: (state) => {
      if (state.user) {
        const lastActive = new Date(state.user.lastActive);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - lastActive.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          // Continue streak
          state.user.streakDays += 1;
        } else if (diffDays > 1) {
          // Reset streak
          state.user.streakDays = 1;
        }
        state.user.lastActive = Date.now();
      }
    },

    // Loading & Error States
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Reset State
    resetMiningState: () => initialState,
  },
});

export const {
  startMining,
  stopMining,
  updateHashrate,
  incrementHashes,
  addCoins,
  updateUptime,
  updateConfig,
  setDifficulty,
  setCurrentPool,
  updatePoolStats,
  setDeviceInfo,
  setUser,
  updateUser,
  addReward,
  updateStreak,
  setLoading,
  setError,
  resetMiningState,
} = miningSlice.actions;

export default miningSlice.reducer;