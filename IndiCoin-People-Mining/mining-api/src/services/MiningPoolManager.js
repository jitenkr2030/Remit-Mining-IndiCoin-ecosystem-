const { MiningSession, NetworkStats } = require('../models');

class MiningPoolManager {
  constructor() {
    this.pools = {
      public: {
        id: 'public',
        name: 'IndiCoin Public Pool',
        difficulty: 'medium',
        minHashRate: 1000,
        maxMiners: 10000,
        rewardRate: 1.0
      },
      bronze: {
        id: 'bronze',
        name: 'Bronze Pool',
        difficulty: 'easy',
        minHashRate: 500,
        maxMiners: 5000,
        rewardRate: 0.8
      },
      silver: {
        id: 'silver',
        name: 'Silver Pool',
        difficulty: 'medium',
        minHashRate: 2000,
        maxMiners: 3000,
        rewardRate: 1.2
      },
      gold: {
        id: 'gold',
        name: 'Gold Pool',
        difficulty: 'hard',
        minHashRate: 5000,
        maxMiners: 1000,
        rewardRate: 1.5
      },
      premium: {
        id: 'premium',
        name: 'Premium Pool',
        difficulty: 'expert',
        minHashRate: 10000,
        maxMiners: 500,
        rewardRate: 2.0
      }
    };
  }

  /**
   * Get current pool statistics
   */
  async getPoolStats(poolId) {
    try {
      const pool = this.pools[poolId];
      if (!pool) {
        throw new Error(`Pool ${poolId} not found`);
      }

      const activeSessions = await MiningSession.find({
        status: 'active',
        difficulty: pool.difficulty
      });

      const totalHashRate = activeSessions.reduce((sum, session) => {
        return sum + (session.performance?.avgHashRate || 0);
      }, 0);

      return {
        poolId,
        activeMiners: activeSessions.length,
        networkHashRate: totalHashRate,
        avgHashRate: activeSessions.length > 0 ? totalHashRate / activeSessions.length : 0,
        utilizationRate: (activeSessions.length / pool.maxMiners) * 100
      };
    } catch (error) {
      console.error(`Error getting stats for pool ${poolId}:`, error);
      throw error;
    }
  }

  /**
   * Get all pool statistics
   */
  async getAllPoolStats() {
    try {
      const stats = {};
      
      for (const poolId of Object.keys(this.pools)) {
        stats[poolId] = await this.getPoolStats(poolId);
      }
      
      return stats;
    } catch (error) {
      console.error('Error getting all pool stats:', error);
      throw error;
    }
  }

  /**
   * Adjust mining difficulties based on network performance
   */
  async adjustDifficulties() {
    try {
      console.log('🔧 Adjusting mining difficulties...');
      
      const networkStats = await this.calculateNetworkHealth();
      const adjustments = this.calculateDifficultyAdjustments(networkStats);
      
      // Update difficulty adjustments
      for (const [poolId, adjustment] of Object.entries(adjustments)) {
        const pool = this.pools[poolId];
        if (pool) {
          console.log(`📊 Pool ${poolId}: difficulty adjustment = ${adjustment.percentage}%`);
          
          // In a real implementation, you would update the pool difficulty
          // and potentially trigger new work assignments
        }
      }
      
      // Record the adjustment in network stats
      await this.recordDifficultyAdjustment(adjustments);
      
      console.log('✅ Difficulty adjustments completed');
    } catch (error) {
      console.error('❌ Error adjusting difficulties:', error);
      throw error;
    }
  }

  /**
   * Calculate current network health metrics
   */
  async calculateNetworkHealth() {
    try {
      // Get recent mining sessions (last hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const recentSessions = await MiningSession.find({
        createdAt: { $gte: oneHourAgo },
        status: { $in: ['active', 'completed'] }
      });

      const totalHashes = recentSessions.reduce((sum, session) => sum + session.hashesCompleted, 0);
      const activeMiners = recentSessions.filter(s => s.status === 'active').length;
      const avgHashRate = recentSessions.length > 0 ? 
        recentSessions.reduce((sum, s) => sum + (s.performance?.avgHashRate || 0), 0) / recentSessions.length : 0;

      return {
        totalHashes,
        activeMiners,
        avgHashRate,
        sessionCount: recentSessions.length,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error calculating network health:', error);
      throw error;
    }
  }

  /**
   * Calculate difficulty adjustments based on network performance
   */
  calculateDifficultyAdjustments(networkHealth) {
    const adjustments = {};
    
    // Target metrics
    const targetAvgHashRate = 5000; // 5k H/s target
    const targetActiveMiners = 1000;
    
    // Calculate adjustments for each pool
    for (const [poolId, pool] of Object.entries(this.pools)) {
      let adjustment = 0;
      
      // Adjust based on average hash rate
      if (networkHealth.avgHashRate > targetAvgHashRate * 1.2) {
        // Network too fast, increase difficulty
        adjustment += 5;
      } else if (networkHealth.avgHashRate < targetAvgHashRate * 0.8) {
        // Network too slow, decrease difficulty
        adjustment -= 5;
      }
      
      // Adjust based on active miners
      if (networkHealth.activeMiners > targetActiveMiners * 1.1) {
        // Too many miners, increase difficulty
        adjustment += 3;
      } else if (networkHealth.activeMiners < targetActiveMiners * 0.9) {
        // Too few miners, decrease difficulty
        adjustment -= 3;
      }
      
      // Limit adjustment to ±15%
      adjustment = Math.max(-15, Math.min(15, adjustment));
      
      adjustments[poolId] = {
        percentage: adjustment,
        reason: this.getAdjustmentReason(adjustment, networkHealth)
      };
    }
    
    return adjustments;
  }

  /**
   * Get human-readable reason for difficulty adjustment
   */
  getAdjustmentReason(adjustment, networkHealth) {
    if (adjustment > 0) {
      return 'Increasing difficulty due to high network performance';
    } else if (adjustment < 0) {
      return 'Decreasing difficulty to encourage more participation';
    } else {
      return 'No adjustment needed - network performing within target range';
    }
  }

  /**
   * Record difficulty adjustment in network stats
   */
  async recordDifficultyAdjustment(adjustments) {
    try {
      const netStats = new NetworkStats({
        activeMiners: 0, // Will be calculated separately
        totalHashes: 0,
        networkHashRate: 0,
        totalRewards: 0,
        averageHashRate: 0,
        difficulty: {
          current: 1000000, // Base difficulty
          adjustment: Object.values(adjustments).reduce((sum, adj) => sum + adj.percentage, 0),
          nextEstimate: 1000000 * (1 + Object.values(adjustments).reduce((sum, adj) => sum + adj.percentage, 0) / 100)
        }
      });
      
      await netStats.save();
    } catch (error) {
      console.error('Error recording difficulty adjustment:', error);
    }
  }

  /**
   * Check if user can join a specific pool
   */
  async canUserJoinPool(poolId, userLevel, userHashRate) {
    try {
      const pool = this.pools[poolId];
      if (!pool) {
        return { canJoin: false, reason: 'Pool not found' };
      }
      
      // Check miner level requirement
      const levelRequirements = {
        public: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
        bronze: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
        silver: ['silver', 'gold', 'platinum', 'diamond'],
        gold: ['gold', 'platinum', 'diamond'],
        premium: ['diamond']
      };
      
      if (!levelRequirements[poolId]?.includes(userLevel)) {
        return { 
          canJoin: false, 
          reason: `Requires ${levelRequirements[poolId][0]} level or higher` 
        };
      }
      
      // Check hash rate requirement
      if (userHashRate < pool.minHashRate) {
        return { 
          canJoin: false, 
          reason: `Minimum hash rate of ${pool.minHashRate} H/s required` 
        };
      }
      
      // Check pool capacity
      const stats = await this.getPoolStats(poolId);
      if (stats.activeMiners >= pool.maxMiners) {
        return { 
          canJoin: false, 
          reason: 'Pool is at maximum capacity' 
        };
      }
      
      return { canJoin: true };
    } catch (error) {
      console.error('Error checking pool access:', error);
      return { canJoin: false, reason: 'Error verifying pool access' };
    }
  }

  /**
   * Get pool capacity information
   */
  async getPoolCapacity() {
    try {
      const capacity = {};
      
      for (const [poolId, pool] of Object.entries(this.pools)) {
        const stats = await this.getPoolStats(poolId);
        capacity[poolId] = {
          current: stats.activeMiners,
          maximum: pool.maxMiners,
          utilization: (stats.activeMiners / pool.maxMiners) * 100,
          available: pool.maxMiners - stats.activeMiners
        };
      }
      
      return capacity;
    } catch (error) {
      console.error('Error getting pool capacity:', error);
      throw error;
    }
  }

  /**
   * Balance miners across pools (auto-assignment)
   */
  async balancePools() {
    try {
      console.log('⚖️ Balancing miners across pools...');
      
      const capacity = await this.getPoolCapacity();
      const underUtilized = Object.entries(capacity)
        .filter(([_, cap]) => cap.utilization < 50)
        .sort((a, b) => b[1].available - a[1].available);
      
      const overUtilized = Object.entries(capacity)
        .filter(([_, cap]) => cap.utilization > 80)
        .sort((a, b) => b[1].utilization - a[1].utilization);
      
      // In a real implementation, you would move miners from over-utilized
      // pools to under-utilized pools automatically
      
      console.log(`📊 Balance summary:`);
      console.log(`   Under-utilized pools: ${underUtilized.length}`);
      console.log(`   Over-utilized pools: ${overUtilized.length}`);
      
      return {
        underUtilized: underUtilized.map(([id, cap]) => ({ poolId: id, ...cap })),
        overUtilized: overUtilized.map(([id, cap]) => ({ poolId: id, ...cap }))
      };
    } catch (error) {
      console.error('Error balancing pools:', error);
      throw error;
    }
  }

  /**
   * Get recommended pool for user based on their stats
   */
  async getRecommendedPool(userLevel, userHashRate) {
    try {
      // Find suitable pools
      const suitablePools = [];
      
      for (const [poolId, pool] of Object.entries(this.pools)) {
        const access = await this.canUserJoinPool(poolId, userLevel, userHashRate);
        if (access.canJoin) {
          suitablePools.push({
            poolId,
            pool,
            access
          });
        }
      }
      
      if (suitablePools.length === 0) {
        return null;
      }
      
      // Sort by reward rate and capacity
      suitablePools.sort((a, b) => {
        const aScore = a.pool.rewardRate * (1 - (a.access.utilizationRate || 0) / 100);
        const bScore = b.pool.rewardRate * (1 - (b.access.utilizationRate || 0) / 100);
        return bScore - aScore;
      });
      
      return suitablePools[0];
    } catch (error) {
      console.error('Error getting recommended pool:', error);
      throw error;
    }
  }
}

module.exports = MiningPoolManager;