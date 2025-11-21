import { MiningEngine, MiningStats, MiningConfig, HashResult, DeviceInfo } from '../types/mining';
import CryptoJS from 'crypto-js';
import DeviceInfoModule from 'react-native-device-info';
import BatteryOptimization from 'react-native-battery-optimization';
import { MiningAPI } from './MiningAPI';

export class MobileMiningEngine implements MiningEngine {
  private isRunning = false;
  private miningInterval: NodeJS.Timeout | null = null;
  private stats: MiningStats;
  private config: MiningConfig;
  private deviceInfo: DeviceInfo;
  private miningAPI: MiningAPI;

  constructor(config: MiningConfig, deviceInfo: DeviceInfo) {
    this.config = config;
    this.deviceInfo = deviceInfo;
    this.stats = {
      totalHashes: 0,
      validHashes: 0,
      invalidHashes: 0,
      currentHashrate: 0,
      averageHashrate: 0,
      coinsEarned: 0,
      sessionStart: 0,
      uptime: 0,
    };
    this.miningAPI = new MiningAPI();
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Mining already running');
      return;
    }

    try {
      // Check battery optimization
      const isOptimized = await this.checkBatteryOptimization();
      if (isOptimized) {
        console.warn('Battery optimization is enabled. Mining may be limited.');
      }

      // Check device capability
      const canMine = await this.checkMiningCapability();
      if (!canMine) {
        throw new Error('Device does not meet minimum mining requirements');
      }

      this.isRunning = true;
      this.stats.sessionStart = Date.now();
      
      console.log('Starting mobile mining...');
      
      // Start mining loop
      this.startMiningLoop();
      
      // Start stats update interval
      this.updateStatsInterval();
      
    } catch (error) {
      console.error('Failed to start mining:', error);
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    
    if (this.miningInterval) {
      clearInterval(this.miningInterval);
      this.miningInterval = null;
    }

    console.log('Mining stopped');
  }

  get isRunning_(): boolean {
    return this.isRunning;
  }

  getStats(): MiningStats {
    return { ...this.stats };
  }

  updateConfig(config: Partial<MiningConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (this.isRunning) {
      // Restart mining with new configuration
      this.restartMining();
    }
  }

  private startMiningLoop(): void {
    const mineHash = async () => {
      if (!this.isRunning) return;

      try {
        // Check if mining should continue based on config
        const shouldContinue = await this.shouldContinueMining();
        if (!shouldContinue) {
          await this.stop();
          return;
        }

        // Perform mining task
        const result = await this.performMiningTask();
        
        if (result) {
          // Update statistics
          this.updateMiningStats(result);
          
          // Submit to mining pool
          await this.submitHash(result);
        }

      } catch (error) {
        console.error('Mining task failed:', error);
      }
    };

    this.miningInterval = setInterval(mineHash, this.config.miningInterval);
  }

  private async shouldContinueMining(): Promise<boolean> {
    // Check battery level
    const batteryLevel = await this.getBatteryLevel();
    if (batteryLevel < this.config.batteryThreshold) {
      console.log('Battery too low, pausing mining');
      return false;
    }

    // Check if device is charging (for higher intensity mining)
    const isCharging = await this.isCharging();
    if (this.config.maxCpuUsage > 7 && !isCharging) {
      console.log('High CPU usage mining requires charging');
      return false;
    }

    // Check if background mining is allowed
    if (!this.config.backgroundMining && await this.isInBackground()) {
      console.log('Background mining disabled');
      return false;
    }

    return true;
  }

  private async performMiningTask(): Promise<HashResult | null> {
    const startTime = Date.now();
    
    try {
      // Generate mining data
      const nonce = Math.floor(Math.random() * 1000000);
      const timestamp = Date.now();
      const targetString = `IndiCoin-${this.deviceInfo.deviceId}-${timestamp}-${nonce}`;
      
      // Perform hash calculation with limited CPU usage
      const hash = await this.calculateHashWithLimits(targetString);
      
      // Check if hash meets difficulty requirement
      const isValid = this.checkDifficulty(hash);
      
      const processingTime = Date.now() - startTime;
      
      return {
        hash,
        difficulty: this.config.difficulty,
        timestamp,
        valid: isValid,
        processingTime,
      };
      
    } catch (error) {
      console.error('Mining task error:', error);
      return null;
    }
  }

  private async calculateHashWithLimits(data: string): Promise<string> {
    // Simulate CPU-throttled hash calculation
    const startTime = Date.now();
    const maxTime = (this.config.maxCpuUsage / 100) * 100; // Convert to ms
    
    // Perform hash with time limit
    const hash = CryptoJS.SHA256(data + Math.random()).toString();
    
    const processingTime = Date.now() - startTime;
    
    // Adjust CPU usage dynamically
    if (processingTime > maxTime) {
      console.log('CPU usage too high, adjusting...');
    }
    
    return hash;
  }

  private checkDifficulty(hash: string): boolean {
    // Simple difficulty check - hash should start with certain number of zeros
    const targetZeros = Math.floor(Math.log10(this.config.difficulty));
    return hash.startsWith('0'.repeat(targetZeros));
  }

  private updateMiningStats(result: HashResult): void {
    this.stats.totalHashes += 1;
    
    if (result.valid) {
      this.stats.validHashes += 1;
    } else {
      this.stats.invalidHashes += 1;
    }

    // Calculate current hashrate
    if (this.stats.sessionStart > 0) {
      const elapsed = (Date.now() - this.stats.sessionStart) / 1000; // seconds
      this.stats.currentHashrate = this.stats.validHashes / elapsed;
    }
  }

  private async submitHash(result: HashResult): Promise<void> {
    if (!result.valid) return;

    try {
      const reward = await this.miningAPI.submitHash({
        hash: result.hash,
        deviceId: this.deviceInfo.deviceId,
        difficulty: result.difficulty,
        processingTime: result.processingTime,
        timestamp: result.timestamp,
      });

      if (reward) {
        this.stats.coinsEarned += reward.amount;
        console.log(`Mining reward: ${reward.amount} IndiCoin`);
      }
      
    } catch (error) {
      console.error('Failed to submit hash:', error);
    }
  }

  private updateStatsInterval(): void {
    setInterval(() => {
      if (this.isRunning && this.stats.sessionStart > 0) {
        this.stats.uptime = Date.now() - this.stats.sessionStart;
      }
    }, 1000);
  }

  private async restartMining(): Promise<void> {
    await this.stop();
    setTimeout(() => {
      if (this.isRunning) {
        this.start();
      }
    }, 1000);
  }

  // Device and System Checks
  private async checkBatteryOptimization(): Promise<boolean> {
    try {
      const isEnabled = await BatteryOptimization.isPowerSaveMode();
      return isEnabled;
    } catch (error) {
      console.warn('Could not check battery optimization:', error);
      return false;
    }
  }

  private async checkMiningCapability(): Promise<boolean> {
    try {
      // Check device specs
      const ram = await DeviceInfoModule.getTotalMemory();
      const cores = await DeviceInfoModule.getCoreCount();
      
      // Minimum requirements
      const minRAM = 1 * 1024 * 1024 * 1024; // 1GB
      const minCores = 2;
      
      return ram >= minRAM && cores >= minCores;
      
    } catch (error) {
      console.warn('Could not check device capability:', error);
      return true; // Assume capable
    }
  }

  private async getBatteryLevel(): Promise<number> {
    // Simplified battery check - in real implementation use battery API
    return 50; // Mock battery level
  }

  private async isCharging(): Promise<boolean> {
    // Simplified charging check - in real implementation use battery API
    return false; // Mock not charging
  }

  private async isInBackground(): Promise<boolean> {
    // Check if app is in background
    // This would be implemented with React Native AppState
    return false;
  }
}