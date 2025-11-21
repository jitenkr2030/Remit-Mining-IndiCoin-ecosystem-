import AsyncStorage from '@react-native-async-storage/async-storage';
import { MiningConfig } from '../types/mining';

export class StorageService {
  private static isInitialized = false;
  private static readonly KEYS = {
    MINING_CONFIG: 'mining_config',
    USER_PREFERENCES: 'user_preferences',
    DEVICE_INFO: 'device_info',
    MINING_SESSIONS: 'mining_sessions',
    ACHIEVEMENTS: 'achievements',
    NOTIFICATION_SETTINGS: 'notification_settings',
    ONBOARDING_COMPLETED: 'onboarding_completed',
    LAST_SYNC: 'last_sync',
    OFFLINE_DATA: 'offline_data',
    CACHE_DATA: 'cache_data',
  };

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Initialize any default values
      await this.setDefaultValues();
      this.isInitialized = true;
      console.log('Storage service initialized');
    } catch (error) {
      console.error('Failed to initialize storage service:', error);
      this.isInitialized = true;
    }
  }

  private static async setDefaultValues(): Promise<void> {
    try {
      // Set default mining config if not exists
      const existingConfig = await this.getMiningConfig();
      if (!existingConfig) {
        const defaultConfig: MiningConfig = {
          maxCpuUsage: 30,
          batteryOptimization: true,
          autoStart: false,
          notificationsEnabled: true,
          difficultyLevel: 'medium',
          energyLimit: 20,
        };
        await this.saveMiningConfig(defaultConfig);
      }

      // Set default notification settings
      const existingNotif = await this.getNotificationSettings();
      if (!existingNotif) {
        await this.saveNotificationSettings({
          miningStarted: true,
          miningStopped: true,
          rewards: true,
          dailyBonus: true,
          batteryAlert: true,
          temperatureAlert: true,
          referralBonus: true,
          networkUpdate: true,
        });
      }
    } catch (error) {
      console.error('Failed to set default values:', error);
    }
  }

  // Mining Configuration
  static async saveMiningConfig(config: MiningConfig): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.MINING_CONFIG, JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save mining config:', error);
      throw error;
    }
  }

  static async getMiningConfig(): Promise<MiningConfig | null> {
    try {
      const config = await AsyncStorage.getItem(this.KEYS.MINING_CONFIG);
      return config ? JSON.parse(config) : null;
    } catch (error) {
      console.error('Failed to get mining config:', error);
      return null;
    }
  }

  // User Preferences
  static async saveUserPreferences(preferences: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save user preferences:', error);
      throw error;
    }
  }

  static async getUserPreferences(): Promise<any | null> {
    try {
      const preferences = await AsyncStorage.getItem(this.KEYS.USER_PREFERENCES);
      return preferences ? JSON.parse(preferences) : null;
    } catch (error) {
      console.error('Failed to get user preferences:', error);
      return null;
    }
  }

  // Device Information
  static async saveDeviceInfo(deviceInfo: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.DEVICE_INFO, JSON.stringify(deviceInfo));
    } catch (error) {
      console.error('Failed to save device info:', error);
      throw error;
    }
  }

  static async getDeviceInfo(): Promise<any | null> {
    try {
      const deviceInfo = await AsyncStorage.getItem(this.KEYS.DEVICE_INFO);
      return deviceInfo ? JSON.parse(deviceInfo) : null;
    } catch (error) {
      console.error('Failed to get device info:', error);
      return null;
    }
  }

  // Mining Sessions
  static async saveMiningSessions(sessions: any[]): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.MINING_SESSIONS, JSON.stringify(sessions));
    } catch (error) {
      console.error('Failed to save mining sessions:', error);
      throw error;
    }
  }

  static async getMiningSessions(): Promise<any[]> {
    try {
      const sessions = await AsyncStorage.getItem(this.KEYS.MINING_SESSIONS);
      return sessions ? JSON.parse(sessions) : [];
    } catch (error) {
      console.error('Failed to get mining sessions:', error);
      return [];
    }
  }

  // Achievements
  static async saveAchievements(achievements: any[]): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
    } catch (error) {
      console.error('Failed to save achievements:', error);
      throw error;
    }
  }

  static async getAchievements(): Promise<any[]> {
    try {
      const achievements = await AsyncStorage.getItem(this.KEYS.ACHIEVEMENTS);
      return achievements ? JSON.parse(achievements) : [];
    } catch (error) {
      console.error('Failed to get achievements:', error);
      return [];
    }
  }

  // Notification Settings
  static async saveNotificationSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.NOTIFICATION_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save notification settings:', error);
      throw error;
    }
  }

  static async getNotificationSettings(): Promise<any | null> {
    try {
      const settings = await AsyncStorage.getItem(this.KEYS.NOTIFICATION_SETTINGS);
      return settings ? JSON.parse(settings) : null;
    } catch (error) {
      console.error('Failed to get notification settings:', error);
      return null;
    }
  }

  // Onboarding
  static async setOnboardingCompleted(completed: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.ONBOARDING_COMPLETED, completed.toString());
    } catch (error) {
      console.error('Failed to set onboarding completed:', error);
      throw error;
    }
  }

  static async isOnboardingCompleted(): Promise<boolean> {
    try {
      const completed = await AsyncStorage.getItem(this.KEYS.ONBOARDING_COMPLETED);
      return completed === 'true';
    } catch (error) {
      console.error('Failed to check onboarding completed:', error);
      return false;
    }
  }

  // Last Sync
  static async setLastSync(timestamp: number): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.LAST_SYNC, timestamp.toString());
    } catch (error) {
      console.error('Failed to set last sync:', error);
      throw error;
    }
  }

  static async getLastSync(): Promise<number | null> {
    try {
      const sync = await AsyncStorage.getItem(this.KEYS.LAST_SYNC);
      return sync ? parseInt(sync, 10) : null;
    } catch (error) {
      console.error('Failed to get last sync:', error);
      return null;
    }
  }

  // Offline Data
  static async saveOfflineData(data: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.OFFLINE_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save offline data:', error);
      throw error;
    }
  }

  static async getOfflineData(): Promise<any | null> {
    try {
      const data = await AsyncStorage.getItem(this.KEYS.OFFLINE_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get offline data:', error);
      return null;
    }
  }

  // Cache Data
  static async saveCacheData(key: string, data: any, ttl?: number): Promise<void> {
    try {
      const cacheItem = {
        data,
        timestamp: Date.now(),
        ttl: ttl || 24 * 60 * 60 * 1000, // 24 hours default
      };
      await AsyncStorage.setItem(`${this.KEYS.CACHE_DATA}_${key}`, JSON.stringify(cacheItem));
    } catch (error) {
      console.error('Failed to save cache data:', error);
      throw error;
    }
  }

  static async getCacheData(key: string): Promise<any | null> {
    try {
      const cached = await AsyncStorage.getItem(`${this.KEYS.CACHE_DATA}_${key}`);
      if (!cached) return null;

      const cacheItem = JSON.parse(cached);
      const isExpired = Date.now() - cacheItem.timestamp > cacheItem.ttl;

      if (isExpired) {
        await this.removeCacheData(key);
        return null;
      }

      return cacheItem.data;
    } catch (error) {
      console.error('Failed to get cache data:', error);
      return null;
    }
  }

  static async removeCacheData(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`${this.KEYS.CACHE_DATA}_${key}`);
    } catch (error) {
      console.error('Failed to remove cache data:', error);
    }
  }

  static async clearAllCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(this.KEYS.CACHE_DATA));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Failed to clear all cache:', error);
    }
  }

  // General storage operations
  static async setItem(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to set item:', error);
      throw error;
    }
  }

  static async getItem(key: string): Promise<any | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Failed to get item:', error);
      return null;
    }
  }

  static async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove item:', error);
      throw error;
    }
  }

  static async getAllKeys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Failed to get all keys:', error);
      return [];
    }
  }

  static async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Failed to clear storage:', error);
      throw error;
    }
  }

  static async getStorageUsage(): Promise<{ keys: number; size: string }> {
    try {
      const keys = await this.getAllKeys();
      let totalSize = 0;
      
      // Note: This is an approximation since AsyncStorage doesn't provide exact size
      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += key.length + value.length;
        }
      }

      return {
        keys: keys.length,
        size: `${(totalSize / 1024).toFixed(2)} KB`,
      };
    } catch (error) {
      console.error('Failed to get storage usage:', error);
      return { keys: 0, size: '0 KB' };
    }
  }
}