const { NetworkStats, MiningSession, User, Reward } = require('../models');

class StatsCollector {
  constructor() {
    this.collectionInterval = 60000; // Collect stats every minute
    this.retentionDays = 30; // Keep stats for 30 days
  }

  /**
   * Record mining start event
   */
  async recordMiningStart(data) {
    try {
      const { deviceId, poolId, userId } = data;
      
      // Update or create real-time stats
      await this.updateRealTimeStats({
        type: 'mining_start',
        deviceId,
        poolId,
        userId,
        timestamp: Date.now()
      });

      console.log(`📈 Recorded mining start: ${deviceId} in pool ${poolId}`);
    } catch (error) {
      console.error('Error recording mining start:', error);
      throw error;
    }
  }

  /**
   * Record mining stop event
   */
  async recordMiningStop(data) {
    try {
      const { deviceId, poolId, userId } = data;
      
      // Update or create real-time stats
      await this.updateRealTimeStats({
        type: 'mining_stop',
        deviceId,
        poolId,
        userId,
        timestamp: Date.now()
      });

      console.log(`📉 Recorded mining stop: ${deviceId} from pool ${poolId}`);
    } catch (error) {
      console.error('Error recording mining stop:', error);
      throw error;
    }
  }

  /**
   * Get real-time stats for a device
   */
  async getRealTimeStats(deviceId) {
    try {
      // Get active mining session for device
      const session = await MiningSession.findOne({
        'deviceInfo.deviceId': deviceId,
        status: 'active'
      });

      if (!session) {
        return {
          deviceId,
          status: 'inactive',
          message: 'No active mining session found'
        };
      }

      const currentTime = new Date();
      const sessionDuration = Math.floor((currentTime - new Date(session.startTime)) / 1000);
      const currentHashRate = session.performance?.avgHashRate || 0;
      const totalHashes = session.hashesCompleted;
      const validHashes = session.validHashes;
      const efficiency = totalHashes > 0 ? (validHashes / totalHashes) * 100 : 0;

      return {
        deviceId,
        status: 'active',
        sessionId: session._id,
        sessionType: session.sessionType,
        duration: sessionDuration,
        hashrate: currentHashRate,
        totalHashes,
        validHashes,
        efficiency: Math.round(efficiency * 100) / 100,
        earnings: session.earnings,
        difficulty: session.difficulty,
        startedAt: session.startTime,
        deviceInfo: session.deviceInfo,
        performance: session.performance
      };
    } catch (error) {
      console.error('Error getting real-time stats:', error);
      throw error;
    }
  }

  /**
   * Update real-time statistics
   */
  async updateRealTimeStats(event) {
    try {
      // In a real implementation, you might use Redis for real-time stats
      // For now, we'll collect aggregate stats periodically
      
      const stats = await this.collectAggregateStats();
      
      // Update network stats
      await this.updateNetworkStats(stats);
      
    } catch (error) {
      console.error('Error updating real-time stats:', error);
    }
  }

  /**
   * Collect aggregate statistics
   */
  async collectAggregateStats() {
    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Active mining sessions
      const activeSessions = await MiningSession.find({
        status: 'active'
      });

      // Calculate device distribution
      const deviceDistribution = {
        mobile: activeSessions.filter(s => s.sessionType === 'mobile').length,
        browser: activeSessions.filter(s => s.sessionType === 'browser').length,
        api: activeSessions.filter(s => s.sessionType === 'api').length
      };

      // Calculate network hash rate
      const totalHashRate = activeSessions.reduce((sum, session) => {
        return sum + (session.performance?.avgHashRate || 0);
      }, 0);

      // Recent activity (last hour)
      const recentSessions = await MiningSession.find({
        createdAt: { $gte: oneHourAgo }
      });

      const recentHashes = recentSessions.reduce((sum, s) => sum + s.hashesCompleted, 0);
      const recentValidHashes = recentSessions.reduce((sum, s) => sum + s.validHashes, 0);

      // 24-hour statistics
      const sessions24h = await MiningSession.find({
        createdAt: { $gte: oneDayAgo }
      });

      const totalHashes24h = sessions24h.reduce((sum, s) => sum + s.hashesCompleted, 0);
      const earnings24h = sessions24h.reduce((sum, s) => sum + s.earnings, 0);

      return {
        timestamp: now,
        activeMiners: activeSessions.length,
        networkHashRate: totalHashRate,
        averageHashRate: activeSessions.length > 0 ? totalHashRate / activeSessions.length : 0,
        deviceDistribution,
        recentActivity: {
          hourHashes: recentHashes,
          hourValidHashes: recentValidHashes,
          sessionCount: recentSessions.length
        },
        dailyStats: {
          totalHashes: totalHashes24h,
          totalEarnings: earnings24h,
          sessionCount: sessions24h.length
        }
      };
    } catch (error) {
      console.error('Error collecting aggregate stats:', error);
      throw error;
    }
  }

  /**
   * Update network statistics
   */
  async updateNetworkStats(stats) {
    try {
      // Create new network stats record
      const networkStats = new NetworkStats({
        activeMiners: stats.activeMiners,
        totalHashes: stats.recentActivity.hourHashes,
        networkHashRate: stats.networkHashRate,
        totalRewards: stats.dailyStats.totalEarnings,
        averageHashRate: stats.averageHashRate,
        deviceDistribution: stats.deviceDistribution,
        geographicDistribution: {
          India: Math.floor(stats.activeMiners * 0.7), // Simplified distribution
          Other: Math.floor(stats.activeMiners * 0.3)
        },
        difficulty: {
          current: await this.calculateCurrentDifficulty(),
          adjustment: 0,
          nextEstimate: await this.calculateNextDifficulty()
        }
      });

      await networkStats.save();
      console.log('📊 Network statistics updated');
    } catch (error) {
      console.error('Error updating network stats:', error);
    }
  }

  /**
   * Calculate current mining difficulty
   */
  async calculateCurrentDifficulty() {
    try {
      // Get recent network performance to calculate difficulty
      const recentStats = await NetworkStats.findOne()
        .sort({ timestamp: -1 });

      if (!recentStats) {
        return 1000000; // Default difficulty
      }

      // Simple difficulty adjustment based on network hash rate
      const targetHashRate = 50000; // 50k H/s target
      const currentHashRate = recentStats.networkHashRate;
      
      if (currentHashRate > targetHashRate * 1.2) {
        // Network too fast, increase difficulty
        return recentStats.difficulty.current * 1.05;
      } else if (currentHashRate < targetHashRate * 0.8) {
        // Network too slow, decrease difficulty
        return recentStats.difficulty.current * 0.95;
      }

      return recentStats.difficulty.current;
    } catch (error) {
      console.error('Error calculating current difficulty:', error);
      return 1000000;
    }
  }

  /**
   * Calculate next difficulty estimate
   */
  async calculateNextDifficulty() {
    try {
      const currentDifficulty = await this.calculateCurrentDifficulty();
      
      // Estimate next difficulty (simplified)
      // In reality, this would be based on complex algorithms
      return currentDifficulty;
    } catch (error) {
      console.error('Error calculating next difficulty:', error);
      return 1000000;
    }
  }

  /**
   * Get historical statistics
   */
  async getHistoricalStats(period = '24h') {
    try {
      let timeFilter = {};
      const now = new Date();
      
      switch (period) {
        case '1h':
          timeFilter = { timestamp: { $gte: new Date(now.getTime() - 60 * 60 * 1000) } };
          break;
        case '24h':
          timeFilter = { timestamp: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
          break;
        case '7d':
          timeFilter = { timestamp: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
          break;
        case '30d':
          timeFilter = { timestamp: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
          break;
      }

      const stats = await NetworkStats.find(timeFilter)
        .sort({ timestamp: -1 })
        .limit(1000); // Limit to prevent large queries

      return {
        period,
        dataPoints: stats.length,
        stats: stats.map(s => ({
          timestamp: s.timestamp,
          activeMiners: s.activeMiners,
          networkHashRate: s.networkHashRate,
          averageHashRate: s.averageHashRate,
          totalHashes: s.totalHashes,
          difficulty: s.difficulty
        }))
      };
    } catch (error) {
      console.error('Error getting historical stats:', error);
      throw error;
    }
  }

  /**
   * Clean up old statistics
   */
  async cleanupOldStats() {
    try {
      const cutoffDate = new Date(Date.now() - this.retentionDays * 24 * 60 * 60 * 1000);
      
      const deletedCount = await NetworkStats.deleteMany({
        timestamp: { $lt: cutoffDate }
      });

      console.log(`🧹 Cleaned up ${deletedCount.deletedCount} old statistics records`);
      return deletedCount.deletedCount;
    } catch (error) {
      console.error('Error cleaning up old stats:', error);
      throw error;
    }
  }

  /**
   * Get mining pool statistics
   */
  async getPoolStatistics() {
    try {
      const activeSessions = await MiningSession.find({ status: 'active' });
      
      const poolStats = {};
      
      // Group by difficulty (which represents pools)
      for (const session of activeSessions) {
        const difficulty = session.difficulty || 'medium';
        
        if (!poolStats[difficulty]) {
          poolStats[difficulty] = {
            activeMiners: 0,
            totalHashRate: 0,
            sessions: []
          };
        }
        
        poolStats[difficulty].activeMiners++;
        poolStats[difficulty].totalHashRate += session.performance?.avgHashRate || 0;
        poolStats[difficulty].sessions.push({
          sessionId: session._id,
          userId: session.userId,
          hashrate: session.performance?.avgHashRate || 0,
          startedAt: session.startTime
        });
      }

      // Calculate averages
      for (const [pool, stats] of Object.entries(poolStats)) {
        stats.averageHashRate = stats.activeMiners > 0 ? 
          stats.totalHashRate / stats.activeMiners : 0;
      }

      return poolStats;
    } catch (error) {
      console.error('Error getting pool statistics:', error);
      throw error;
    }
  }

  /**
   * Generate network health report
   */
  async generateNetworkHealthReport() {
    try {
      const currentStats = await this.collectAggregateStats();
      const historical = await this.getHistoricalStats('24h');
      const poolStats = await this.getPoolStatistics();

      // Calculate trends
      const hashRateTrend = this.calculateTrend(
        historical.stats.map(s => s.networkHashRate)
      );

      const minerTrend = this.calculateTrend(
        historical.stats.map(s => s.activeMiners)
      );

      const healthScore = this.calculateNetworkHealthScore(currentStats, hashRateTrend);

      return {
        timestamp: new Date(),
        current: currentStats,
        trends: {
          hashRate: hashRateTrend,
          minerCount: minerTrend
        },
        pools: poolStats,
        healthScore,
        recommendations: this.generateRecommendations(currentStats, healthScore)
      };
    } catch (error) {
      console.error('Error generating network health report:', error);
      throw error;
    }
  }

  /**
   * Calculate trend from data points
   */
  calculateTrend(dataPoints) {
    if (dataPoints.length < 2) return 0;
    
    const first = dataPoints[0];
    const last = dataPoints[dataPoints.length - 1];
    const change = ((last - first) / first) * 100;
    
    return {
      change: Math.round(change * 100) / 100,
      direction: change > 0 ? 'increasing' : change < 0 ? 'decreasing' : 'stable'
    };
  }

  /**
   * Calculate overall network health score
   */
  calculateNetworkHealthScore(currentStats, hashRateTrend) {
    let score = 100;

    // Deduct points for low activity
    if (currentStats.activeMiners < 10) score -= 20;
    else if (currentStats.activeMiners < 50) score -= 10;

    // Deduct points for declining hash rate
    if (hashRateTrend.direction === 'decreasing' && Math.abs(hashRateTrend.change) > 10) {
      score -= 15;
    }

    // Deduct points for no activity
    if (currentStats.activeMiners === 0) score -= 50;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate recommendations based on network state
   */
  generateRecommendations(currentStats, healthScore) {
    const recommendations = [];

    if (currentStats.activeMiners < 10) {
      recommendations.push({
        type: 'recruitment',
        priority: 'high',
        message: 'Low active miner count. Consider promotional campaigns to attract new miners.'
      });
    }

    if (healthScore < 50) {
      recommendations.push({
        type: 'difficulty',
        priority: 'medium',
        message: 'Network health is low. Consider reducing difficulty to encourage participation.'
      });
    }

    if (currentStats.deviceDistribution.mobile > currentStats.deviceDistribution.browser * 2) {
      recommendations.push({
        type: 'diversification',
        priority: 'low',
        message: 'Heavy mobile usage detected. Consider optimizing browser mining experience.'
      });
    }

    return recommendations;
  }

  /**
   * Export statistics for analytics
   */
  async exportStatistics(startDate, endDate) {
    try {
      const stats = await NetworkStats.find({
        timestamp: {
          $gte: startDate,
          $lte: endDate
        }
      }).sort({ timestamp: 1 });

      const sessions = await MiningSession.find({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }).sort({ createdAt: 1 });

      const rewards = await Reward.find({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }).sort({ createdAt: 1 });

      return {
        period: { startDate, endDate },
        networkStats: stats,
        miningSessions: sessions,
        rewards: rewards,
        summary: {
          totalSessions: sessions.length,
          totalRewards: rewards.length,
          totalEarnings: rewards.reduce((sum, r) => sum + r.amount, 0),
          avgDailyMiners: stats.length > 0 ? 
            stats.reduce((sum, s) => sum + s.activeMiners, 0) / stats.length : 0
        }
      };
    } catch (error) {
      console.error('Error exporting statistics:', error);
      throw error;
    }
  }
}

module.exports = StatsCollector;