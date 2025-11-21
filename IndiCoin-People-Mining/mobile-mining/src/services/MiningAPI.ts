import axios, { AxiosInstance } from 'axios';
import { MiningStats, RewardHistory, DeviceInfo, HashResult, MiningPool } from '../types/mining';

export interface SubmitHashRequest {
  hash: string;
  deviceId: string;
  difficulty: number;
  processingTime: number;
  timestamp: number;
}

export interface RewardResponse {
  amount: number;
  transactionId: string;
  poolId: string;
  timestamp: number;
}

export interface MiningPoolResponse {
  pool: MiningPool;
  queue: number;
  estimatedTime: number;
}

export interface DeviceFingerprintResponse {
  fingerprint: string;
  isValid: boolean;
  confidence: number;
  warnings: string[];
}

export class MiningAPI {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.REACT_NATIVE_MINING_API_URL || 'https://mining-api.indicoin.in';
    
    this.api = axios.create({
      baseURL: `${this.baseURL}/api`,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'IndiCoin-Mining/1.0.0',
      },
    });

    // Request interceptor for authentication
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Mining API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Authentication & User Management
  async authenticateDevice(deviceInfo: DeviceInfo): Promise<string> {
    try {
      const response = await this.api.post('/auth/device', {
        deviceInfo,
        timestamp: Date.now(),
      });

      if (response.data.success) {
        this.saveAuthToken(response.data.token);
        return response.data.token;
      }
      
      throw new Error('Authentication failed');
    } catch (error) {
      console.error('Device authentication error:', error);
      throw error;
    }
  }

  async getUserProfile(): Promise<any> {
    try {
      const response = await this.api.get('/user/profile');
      return response.data;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      throw error;
    }
  }

  async updateUserPreferences(preferences: any): Promise<void> {
    try {
      await this.api.put('/user/preferences', preferences);
    } catch (error) {
      console.error('Failed to update preferences:', error);
      throw error;
    }
  }

  // Mining Pool Management
  async joinMiningPool(poolId: string): Promise<MiningPoolResponse> {
    try {
      const response = await this.api.post('/pools/join', { poolId });
      return response.data;
    } catch (error) {
      console.error('Failed to join mining pool:', error);
      throw error;
    }
  }

  async getAvailablePools(): Promise<MiningPool[]> {
    try {
      const response = await this.api.get('/pools');
      return response.data.pools || [];
    } catch (error) {
      console.error('Failed to get mining pools:', error);
      return [];
    }
  }

  async leaveMiningPool(poolId: string): Promise<void> {
    try {
      await this.api.post('/pools/leave', { poolId });
    } catch (error) {
      console.error('Failed to leave mining pool:', error);
      throw error;
    }
  }

  // Hash Submission & Rewards
  async submitHash(request: SubmitHashRequest): Promise<RewardResponse | null> {
    try {
      // Add anti-cheat validation
      const antiCheatData = await this.collectAntiCheatData();
      
      const response = await this.api.post('/mining/submit', {
        ...request,
        antiCheatData,
      });

      if (response.data.success && response.data.reward) {
        return response.data.reward;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to submit hash:', error);
      return null;
    }
  }

  async getMiningStats(): Promise<MiningStats> {
    try {
      const response = await this.api.get('/mining/stats');
      return response.data;
    } catch (error) {
      console.error('Failed to get mining stats:', error);
      throw error;
    }
  }

  async getRewardHistory(limit: number = 50): Promise<RewardHistory[]> {
    try {
      const response = await this.api.get(`/mining/rewards?limit=${limit}`);
      return response.data.rewards || [];
    } catch (error) {
      console.error('Failed to get reward history:', error);
      return [];
    }
  }

  // Referral System
  async submitReferral(referralCode: string): Promise<{ success: boolean; bonus: number }> {
    try {
      const response = await this.api.post('/referral/submit', { referralCode });
      return response.data;
    } catch (error) {
      console.error('Failed to submit referral:', error);
      throw error;
    }
  }

  async getReferralStats(): Promise<any> {
    try {
      const response = await this.api.get('/referral/stats');
      return response.data;
    } catch (error) {
      console.error('Failed to get referral stats:', error);
      throw error;
    }
  }

  // Anti-Cheating & Security
  async generateDeviceFingerprint(): Promise<DeviceFingerprintResponse> {
    try {
      const response = await this.api.post('/security/fingerprint');
      return response.data;
    } catch (error) {
      console.error('Failed to generate device fingerprint:', error);
      throw error;
    }
  }

  async reportSuspiciousActivity(reason: string, confidence: number): Promise<void> {
    try {
      await this.api.post('/security/report', {
        reason,
        confidence,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Failed to report suspicious activity:', error);
    }
  }

  async collectAntiCheatData(): Promise<any> {
    return {
      timestamp: Date.now(),
      batteryLevel: await this.getBatteryLevel(),
      isCharging: await this.isCharging(),
      appState: await this.getAppState(),
      screenState: await this.getScreenState(),
      // Add more anti-cheat metrics
    };
  }

  // System & Battery Monitoring
  async getSystemInfo(): Promise<any> {
    try {
      const response = await this.api.get('/system/info');
      return response.data;
    } catch (error) {
      console.error('Failed to get system info:', error);
      return {};
    }
  }

  async reportBatteryOptimization(isEnabled: boolean): Promise<void> {
    try {
      await this.api.post('/system/battery-optimization', { isEnabled });
    } catch (error) {
      console.error('Failed to report battery optimization:', error);
    }
  }

  // Education & Community
  async getEducationalContent(): Promise<any[]> {
    try {
      const response = await this.api.get('/education/content');
      return response.data.content || [];
    } catch (error) {
      console.error('Failed to get educational content:', error);
      return [];
    }
  }

  async getDailyChallenge(): Promise<any> {
    try {
      const response = await this.api.get('/education/daily-challenge');
      return response.data;
    } catch (error) {
      console.error('Failed to get daily challenge:', error);
      return null;
    }
  }

  async submitDailyChallengeCompletion(challengeId: string): Promise<{ reward: number }> {
    try {
      const response = await this.api.post('/education/challenge/complete', { challengeId });
      return response.data;
    } catch (error) {
      console.error('Failed to submit challenge completion:', error);
      throw error;
    }
  }

  // Notifications
  async registerForPushNotifications(token: string): Promise<void> {
    try {
      await this.api.post('/notifications/register', { token });
    } catch (error) {
      console.error('Failed to register for push notifications:', error);
    }
  }

  // Utility Methods
  private getAuthToken(): string | null {
    // Get token from AsyncStorage
    return '';
  }

  private saveAuthToken(token: string): void {
    // Save token to AsyncStorage
  }

  private async getBatteryLevel(): Promise<number> {
    // Mock implementation - would use battery API
    return 50;
  }

  private async isCharging(): Promise<boolean> {
    // Mock implementation - would use battery API
    return false;
  }

  private async getAppState(): Promise<string> {
    // Mock implementation - would use AppState API
    return 'active';
  }

  private async getScreenState(): Promise<string> {
    // Mock implementation - would use screen state API
    return 'unlocked';
  }

  // Health Check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.api.get('/health');
      return response.data.status === 'ok';
    } catch (error) {
      console.error('Mining API health check failed:', error);
      return false;
    }
  }
}