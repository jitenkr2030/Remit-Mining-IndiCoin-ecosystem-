// Mining Types
export interface MiningStats {
  totalHashes: number;
  validHashes: number;
  invalidHashes: number;
  currentHashrate: number;
  averageHashrate: number;
  coinsEarned: number;
  sessionStart: number;
  uptime: number;
}

export interface MiningConfig {
  difficulty: number;
  targetHashes: number;
  maxCpuUsage: number; // Percentage (1-10%)
  batteryThreshold: number; // Minimum battery %
  miningInterval: number; // ms between mining attempts
  backgroundMining: boolean;
}

export interface MiningSession {
  id: string;
  startTime: number;
  endTime?: number;
  duration: number;
  hashesCompleted: number;
  coinsEarned: number;
  deviceInfo: DeviceInfo;
}

export interface DeviceInfo {
  deviceId: string;
  model: string;
  manufacturer: string;
  platform: string;
  version: string;
  ram: number;
  cores: number;
  isEmulator: boolean;
  hasRoot: boolean;
  fingerprint: string;
}

export interface MiningPool {
  id: string;
  name: string;
  url: string;
  difficulty: number;
  active: boolean;
  miners: number;
  averageReward: number;
}

export interface RewardHistory {
  id: string;
  amount: number;
  timestamp: number;
  miningSessionId: string;
  poolId: string;
  transactionHash?: string;
}

export interface AntiCheatReport {
  deviceId: string;
  suspiciousActivity: boolean;
  reasons: string[];
  confidence: number;
  timestamp: number;
}

// User & Wallet Types
export interface MiningUser {
  id: string;
  walletAddress: string;
  referralCode: string;
  referredBy?: string;
  totalEarnings: number;
  miningLevel: number;
  streakDays: number;
  lastActive: number;
  preferences: UserPreferences;
}

export interface UserPreferences {
  autoMining: boolean;
  notifications: boolean;
  batteryOptimization: boolean;
  backgroundMining: boolean;
  miningIntensity: 'low' | 'medium' | 'high';
  language: string;
  currency: string;
}

// Mining Engine Types
export interface MiningEngine {
  start(): Promise<void>;
  stop(): Promise<void>;
  isRunning: boolean;
  getStats(): MiningStats;
  updateConfig(config: Partial<MiningConfig>): void;
}

export interface HashResult {
  hash: string;
  difficulty: number;
  timestamp: number;
  valid: boolean;
  processingTime: number;
}

// API Response Types
export interface MiningApiResponse {
  success: boolean;
  data?: any;
  error?: string;
  code?: string;
}

export interface MiningPoolStatus {
  poolId: string;
  connected: boolean;
  currentDifficulty: number;
  queueSize: number;
  estimatedTimeToReward: number;
}

// Navigation Types
export type MiningScreens = 
  | 'MiningDashboard'
  | 'MiningStats'
  | 'MiningHistory'
  | 'Settings'
  | 'Wallet'
  | 'Referral'
  | 'Education';

// Redux State Types
export interface MiningState {
  isActive: boolean;
  stats: MiningStats;
  config: MiningConfig;
  currentPool: MiningPool | null;
  session: MiningSession | null;
  deviceInfo: DeviceInfo | null;
  user: MiningUser | null;
  rewards: RewardHistory[];
  loading: boolean;
  error: string | null;
}

export interface RootState {
  mining: MiningState;
  settings: SettingsState;
}