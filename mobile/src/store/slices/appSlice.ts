import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Theme } from '../../types';

interface AppState {
  isInitialized: boolean;
  isOnline: boolean;
  currentLanguage: string;
  supportedLanguages: string[];
  theme: Theme;
  apiBaseUrl: string;
  appVersion: string;
  buildNumber: string;
  lastSyncTime: string | null;
  pushToken: string | null;
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  autoLockEnabled: boolean;
  autoLockTimeout: number; // minutes
  maintenanceMode: boolean;
  crashlyticsEnabled: boolean;
  analyticsEnabled: boolean;
}

const initialState: AppState = {
  isInitialized: false,
  isOnline: true,
  currentLanguage: 'en',
  supportedLanguages: ['en', 'hi', 'bhojpuri', 'ta', 'te', 'kn', 'bn', 'mr'],
  theme: {
    colors: {
      primary: '#1E3A8A',
      secondary: '#3B82F6',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#1F2937',
      textSecondary: '#6B7280',
      textMuted: '#9CA3AF',
      border: '#E5E7EB',
      divider: '#F3F4F6',
      error: '#EF4444',
      warning: '#F59E0B',
      success: '#10B981',
      info: '#3B82F6',
    },
    typography: {
      h1: { fontSize: 32, fontWeight: 'bold' },
      h2: { fontSize: 28, fontWeight: 'bold' },
      h3: { fontSize: 24, fontWeight: 'bold' },
      h4: { fontSize: 20, fontWeight: '600' },
      h5: { fontSize: 18, fontWeight: '600' },
      body1: { fontSize: 16, fontWeight: '400' },
      body2: { fontSize: 14, fontWeight: '400' },
      caption: { fontSize: 12, fontWeight: '400' },
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    borderRadius: {
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16,
    },
    shadows: {
      sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      },
      md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
      },
      lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
      },
    },
  },
  apiBaseUrl: 'http://localhost:5000/api',
  appVersion: '1.0.0',
  buildNumber: '1',
  lastSyncTime: null,
  pushToken: null,
  biometricEnabled: false,
  notificationsEnabled: true,
  autoLockEnabled: true,
  autoLockTimeout: 5,
  maintenanceMode: false,
  crashlyticsEnabled: true,
  analyticsEnabled: true,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.currentLanguage = action.payload;
    },
    updateTheme: (state, action: PayloadAction<Partial<Theme>>) => {
      state.theme = { ...state.theme, ...action.payload };
    },
    setApiBaseUrl: (state, action: PayloadAction<string>) => {
      state.apiBaseUrl = action.payload;
    },
    updateLastSyncTime: (state) => {
      state.lastSyncTime = new Date().toISOString();
    },
    setPushToken: (state, action: PayloadAction<string | null>) => {
      state.pushToken = action.payload;
    },
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.biometricEnabled = action.payload;
    },
    setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.notificationsEnabled = action.payload;
    },
    setAutoLockEnabled: (state, action: PayloadAction<boolean>) => {
      state.autoLockEnabled = action.payload;
    },
    setAutoLockTimeout: (state, action: PayloadAction<number>) => {
      state.autoLockTimeout = action.payload;
    },
    setMaintenanceMode: (state, action: PayloadAction<boolean>) => {
      state.maintenanceMode = action.payload;
    },
    setCrashlyticsEnabled: (state, action: PayloadAction<boolean>) => {
      state.crashlyticsEnabled = action.payload;
    },
    setAnalyticsEnabled: (state, action: PayloadAction<boolean>) => {
      state.analyticsEnabled = action.payload;
    },
    resetAppState: (state) => {
      // Keep essential app state but reset transient data
      state.isOnline = true;
      state.lastSyncTime = null;
      state.pushToken = null;
    },
  },
});

export const {
  setInitialized,
  setOnlineStatus,
  setLanguage,
  updateTheme,
  setApiBaseUrl,
  updateLastSyncTime,
  setPushToken,
  setBiometricEnabled,
  setNotificationsEnabled,
  setAutoLockEnabled,
  setAutoLockTimeout,
  setMaintenanceMode,
  setCrashlyticsEnabled,
  setAnalyticsEnabled,
  resetAppState,
} = appSlice.actions;

export default appSlice.reducer;