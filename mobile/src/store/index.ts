import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from '@reduxjs/toolkit';

// Import slices
import authSlice from './slices/authSlice';
import walletSlice from './slices/walletSlice';
import transactionSlice from './slices/transactionSlice';
import remittanceSlice from './slices/remittanceSlice';
import investmentSlice from './slices/investmentSlice';
import insuranceSlice from './slices/insuranceSlice';
import agentSlice from './slices/agentSlice';
import billPaymentSlice from './slices/billPaymentSlice';
import gamificationSlice from './slices/gamificationSlice';
import notificationSlice from './slices/notificationSlice';
import appSlice from './slices/appSlice';
import uiSlice from './slices/uiSlice';

const persistConfig = {
  key: 'indiremite-mobile',
  storage: AsyncStorage,
  whitelist: ['auth', 'app'], // Only persist auth and app state
  blacklist: ['ui'], // Don't persist UI state
};

const rootReducer = combineReducers({
  auth: authSlice,
  wallet: walletSlice,
  transaction: transactionSlice,
  remittance: remittanceSlice,
  investment: investmentSlice,
  insurance: insuranceSlice,
  agent: agentSlice,
  billPayment: billPaymentSlice,
  gamification: gamificationSlice,
  notification: notificationSlice,
  app: appSlice,
  ui: uiSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['register'],
      },
    }),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export selectors
export const selectAuth = (state: RootState) => state.auth;
export const selectWallet = (state: RootState) => state.wallet;
export const selectTransaction = (state: RootState) => state.transaction;
export const selectRemittance = (state: RootState) => state.remittance;
export const selectInvestment = (state: RootState) => state.investment;
export const selectInsurance = (state: RootState) => state.insurance;
export const selectAgent = (state: RootState) => state.agent;
export const selectBillPayment = (state: RootState) => state.billPayment;
export const selectGamification = (state: RootState) => state.gamification;
export const selectNotification = (state: RootState) => state.notification;
export const selectApp = (state: RootState) => state.app;
export const selectUI = (state: RootState) => state.ui;