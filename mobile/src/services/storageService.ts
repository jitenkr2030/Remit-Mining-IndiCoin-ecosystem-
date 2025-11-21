import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

class StorageService {
  private static instance: StorageService;
  
  // Storage keys
  private readonly KEYS = {
    AUTH_TOKEN: 'auth_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
    BIOMETRIC_ENABLED: 'biometric_enabled',
    LANGUAGE: 'language',
    THEME: 'theme',
    PUSH_TOKEN: 'push_token',
    ONBOARDING_COMPLETED: 'onboarding_completed',
    APP_VERSION: 'app_version',
    LAST_SYNC_TIME: 'last_sync_time',
    CACHE_DATA: 'cache_data',
  };

  private constructor() {}

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // Auth token management
  async storeAuthToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.AUTH_TOKEN, token);
    } catch (error) {
      console.error('Failed to store auth token:', error);
      throw error;
    }
  }

  async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  async storeRefreshToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.REFRESH_TOKEN, token);
    } catch (error) {
      console.error('Failed to store refresh token:', error);
      throw error;
    }
  }

  async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  // User data management
  async storeUser(user: User): Promise<void> {
    try {
      const userData = JSON.stringify(user);
      await AsyncStorage.setItem(this.KEYS.USER_DATA, userData);
    } catch (error) {
      console.error('Failed to store user data:', error);
      throw error;
    }
  }

  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(this.KEYS.USER_DATA);
      if (userData) {
        return JSON.parse(userData);
      }
      return null;
    } catch (error) {
      console.error('Failed to get user data:', error);
      return null;
    }
  }

  // Combined auth data
  async storeAuthData(token: string, refreshToken: string, user: User): Promise<void> {
    try {
      await Promise.all([
        this.storeAuthToken(token),
        this.storeRefreshToken(refreshToken),
        this.storeUser(user),
      ]);
    } catch (error) {
      console.error('Failed to store auth data:', error);
      throw error;
    }
  }

  async clearAuthData(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(this.KEYS.AUTH_TOKEN),
        AsyncStorage.removeItem(this.KEYS.REFRESH_TOKEN),
        AsyncStorage.removeItem(this.KEYS.USER_DATA),
      ]);
    } catch (error) {
      console.error('Failed to clear auth data:', error);
      throw error;
    }
  }

  // Biometric settings
  async storeBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.BIOMETRIC_ENABLED, enabled.toString());
    } catch (error) {
      console.error('Failed to store biometric setting:', error);
    }
  }

  async isBiometricEnabled(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(this.KEYS.BIOMETRIC_ENABLED);
      return value === 'true';
    } catch (error) {
      console.error('Failed to get biometric setting:', error);
      return false;
    }
  }

  // Language preference
  async storeLanguage(language: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.LANGUAGE, language);
    } catch (error) {
      console.error('Failed to store language:', error);
    }
  }

  async getLanguage(): Promise<string> {
    try {
      return (await AsyncStorage.getItem(this.KEYS.LANGUAGE)) || 'en';
    } catch (error) {
      console.error('Failed to get language:', error);
      return 'en';
    }
  }

  // Theme preference
  async storeTheme(theme: 'light' | 'dark' | 'auto'): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.THEME, theme);
    } catch (error) {
      console.error('Failed to store theme:', error);
    }
  }

  async getTheme(): Promise<'light' | 'dark' | 'auto'> {
    try {
      const theme = await AsyncStorage.getItem(this.KEYS.THEME);
      return (theme as 'light' | 'dark' | 'auto') || 'auto';
    } catch (error) {
      console.error('Failed to get theme:', error);
      return 'auto';
    }
  }

  // Push notification token
  async storePushToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.PUSH_TOKEN, token);
    } catch (error) {
      console.error('Failed to store push token:', error);
    }
  }

  async getPushToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.KEYS.PUSH_TOKEN);
    } catch (error) {
      console.error('Failed to get push token:', error);
      return null;
    }
  }

  // Onboarding status
  async markOnboardingCompleted(): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.ONBOARDING_COMPLETED, 'true');
    } catch (error) {
      console.error('Failed to mark onboarding as completed:', error);
    }
  }

  async isOnboardingCompleted(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(this.KEYS.ONBOARDING_COMPLETED);
      return value === 'true';
    } catch (error) {
      console.error('Failed to check onboarding status:', error);
      return false;
    }
  }

  // App version tracking
  async storeAppVersion(version: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.APP_VERSION, version);
    } catch (error) {
      console.error('Failed to store app version:', error);
    }
  }

  async getStoredAppVersion(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.KEYS.APP_VERSION);
    } catch (error) {
      console.error('Failed to get stored app version:', error);
      return null;
    }
  }

  // Last sync time
  async storeLastSyncTime(timestamp: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.LAST_SYNC_TIME, timestamp);
    } catch (error) {
      console.error('Failed to store last sync time:', error);
    }
  }

  async getLastSyncTime(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.KEYS.LAST_SYNC_TIME);
    } catch (error) {
      console.error('Failed to get last sync time:', error);
      return null;
    }
  }

  // Cache data for offline access
  async storeCacheData(key: string, data: any): Promise<void> {
    try {
      const cacheKey = `${this.KEYS.CACHE_DATA}_${key}`;
      const dataString = JSON.stringify(data);
      await AsyncStorage.setItem(cacheKey, dataString);
    } catch (error) {
      console.error('Failed to store cache data:', error);
    }
  }

  async getCacheData(key: string): Promise<any | null> {
    try {
      const cacheKey = `${this.KEYS.CACHE_DATA}_${key}`;
      const dataString = await AsyncStorage.getItem(cacheKey);
      if (dataString) {
        return JSON.parse(dataString);
      }
      return null;
    } catch (error) {
      console.error('Failed to get cache data:', error);
      return null;
    }
  }

  async removeCacheData(key: string): Promise<void> {
    try {
      const cacheKey = `${this.KEYS.CACHE_DATA}_${key}`;
      await AsyncStorage.removeItem(cacheKey);
    } catch (error) {
      console.error('Failed to remove cache data:', error);
    }
  }

  // Clear all cache data
  async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.KEYS.CACHE_DATA));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }

  // Clear all data
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Failed to clear all storage:', error);
      throw error;
    }
  }

  // Get all stored keys
  async getAllKeys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Failed to get all keys:', error);
      return [];
    }
  }
}

export const storageService = StorageService.getInstance();
export default storageService;