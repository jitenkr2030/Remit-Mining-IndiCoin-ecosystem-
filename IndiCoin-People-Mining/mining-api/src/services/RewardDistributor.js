const { Reward, User, MiningSession, ReferralTransaction } = require('../models');

class RewardDistributor {
  constructor() {
    this.rewardRates = {
      easy: 0.5,
      medium: 1.0,
      hard: 1.5,
      expert: 2.0
    };
    
    this.bonusRates = {
      daily: 10,
      referral: 2, // 2% of referred user's earnings
      milestone: 50,
      streak: 5 // Daily streak bonus
    };
  }

  /**
   * Process pending rewards for all users
   */
  async processPendingRewards() {
    try {
      console.log('💰 Processing pending rewards...');
      
      const pendingRewards = await Reward.find({
        status: 'pending'
      });

      let processedCount = 0;
      let totalAmount = 0;

      for (const reward of pendingRewards) {
        try {
          const result = await this.processReward(reward);
          if (result.success) {
            processedCount++;
            totalAmount += result.amount;
          }
        } catch (error) {
          console.error(`Error processing reward ${reward._id}:`, error);
        }
      }

      console.log(`✅ Processed ${processedCount} rewards totaling ${totalAmount} IND`);
      return { processedCount, totalAmount };
    } catch (error) {
      console.error('❌ Error processing pending rewards:', error);
      throw error;
    }
  }

  /**
   * Process a specific reward
   */
  async processReward(reward) {
    try {
      // Validate reward
      const validation = await this.validateReward(reward);
      if (!validation.valid) {
        await this.markRewardAsInvalid(reward, validation.reason);
        return { success: false, reason: validation.reason };
      }

      // Calculate final amount
      const finalAmount = await this.calculateFinalAmount(reward);
      
      // Update reward status
      reward.status = 'confirmed';
      reward.amount = finalAmount;
      await reward.save();

      // Update user earnings
      const user = await User.findById(reward.userId);
      if (user) {
        user.totalEarnings += finalAmount;
        await user.save();
      }

      return { 
        success: true, 
        amount: finalAmount,
        rewardId: reward._id 
      };
    } catch (error) {
      console.error('Error processing reward:', error);
      return { success: false, reason: error.message };
    }
  }

  /**
   * Validate a reward before processing
   */
  async validateReward(reward) {
    try {
      // Check if user exists and is active
      const user = await User.findById(reward.userId);
      if (!user || user.isBlocked) {
        return { valid: false, reason: 'User not found or blocked' };
      }

      // Check if session is valid (if applicable)
      if (reward.sessionId) {
        const session = await MiningSession.findById(reward.sessionId);
        if (!session || session.userId.toString() !== reward.userId.toString()) {
          return { valid: false, reason: 'Invalid mining session' };
        }
      }

      // Check for duplicate rewards
      const duplicateCheck = await Reward.findOne({
        userId: reward.userId,
        sessionId: reward.sessionId,
        type: reward.type,
        _id: { $ne: reward._id },
        status: { $in: ['pending', 'confirmed', 'claimed'] }
      });

      if (duplicateCheck) {
        return { valid: false, reason: 'Duplicate reward detected' };
      }

      // Check if reward has expired
      if (reward.expiresAt && new Date() > reward.expiresAt) {
        return { valid: false, reason: 'Reward has expired' };
      }

      return { valid: true };
    } catch (error) {
      console.error('Error validating reward:', error);
      return { valid: false, reason: 'Validation error' };
    }
  }

  /**
   * Calculate final reward amount with bonuses and adjustments
   */
  async calculateFinalAmount(reward) {
    try {
      let finalAmount = reward.amount;

      // Apply user level multiplier
      const user = await User.findById(reward.userId);
      if (user) {
        const levelMultiplier = this.getLevelMultiplier(user.minerLevel);
        finalAmount *= levelMultiplier;
      }

      // Apply referral bonus if applicable
      if (reward.type === 'mining' && user && user.referredBy) {
        const referralBonus = await this.calculateReferralBonus(user, finalAmount);
        finalAmount += referralBonus;
      }

      // Apply streak bonus for daily rewards
      if (reward.type === 'daily') {
        const streakBonus = await this.calculateStreakBonus(user);
        finalAmount += streakBonus;
      }

      // Round to 2 decimal places
      return Math.round(finalAmount * 100) / 100;
    } catch (error) {
      console.error('Error calculating final amount:', error);
      return reward.amount;
    }
  }

  /**
   * Get user level multiplier for rewards
   */
  getLevelMultiplier(level) {
    const multipliers = {
      bronze: 1.0,
      silver: 1.1,
      gold: 1.25,
      platinum: 1.5,
      diamond: 2.0
    };
    
    return multipliers[level] || 1.0;
  }

  /**
   * Calculate referral bonus for miner
   */
  async calculateReferralBonus(user, miningAmount) {
    try {
      const referrer = await User.findById(user.referredBy);
      if (!referrer) return 0;

      // 2% referral bonus to referrer
      const referralBonus = miningAmount * 0.02;

      // Create referral transaction record
      const transaction = new ReferralTransaction({
        referrerId: user.referredBy,
        referredUserId: user._id,
        referredUserId: user._id,
        referralType: 'mining_bonus',
        referredUserEarnings: miningAmount,
        referrerBonus: referralBonus,
        bonusPercentage: 2,
        status: 'confirmed'
      });

      await transaction.save();

      // Update referrer's earnings
      referrer.referralEarnings += referralBonus;
      await referrer.save();

      return referralBonus;
    } catch (error) {
      console.error('Error calculating referral bonus:', error);
      return 0;
    }
  }

  /**
   * Calculate daily streak bonus
   */
  async calculateStreakBonus(user) {
    try {
      if (!user) return 0;

      // Get user's recent daily rewards
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const recentDailyRewards = await Reward.find({
        userId: user._id,
        type: 'daily',
        createdAt: { $gte: sevenDaysAgo }
      }).sort({ createdAt: -1 });

      // Calculate current streak
      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < recentDailyRewards.length; i++) {
        const rewardDate = new Date(recentDailyRewards[i].createdAt);
        rewardDate.setHours(0, 0, 0, 0);
        
        const daysDiff = Math.floor((today - rewardDate) / (24 * 60 * 60 * 1000));
        
        if (daysDiff === i) {
          streak++;
        } else {
          break;
        }
      }

      // Streak bonus: 5 IND per day of streak, max 50 IND
      const streakBonus = Math.min(streak * this.bonusRates.streak, 50);
      
      return streakBonus;
    } catch (error) {
      console.error('Error calculating streak bonus:', error);
      return 0;
    }
  }

  /**
   * Mark reward as invalid
   */
  async markRewardAsInvalid(reward, reason) {
    try {
      reward.status = 'cancelled';
      reward.metadata = {
        ...reward.metadata,
        invalidationReason: reason,
        invalidatedAt: new Date()
      };
      await reward.save();
    } catch (error) {
      console.error('Error marking reward as invalid:', error);
    }
  }

  /**
   * Create milestone rewards for users
   */
  async createMilestoneRewards() {
    try {
      console.log('🏆 Creating milestone rewards...');
      
      const milestones = [
        { type: 'hashes', target: 1000, reward: 25 },
        { type: 'hashes', target: 10000, reward: 100 },
        { type: 'hashes', target: 100000, reward: 500 },
        { type: 'sessions', target: 10, reward: 50 },
        { type: 'sessions', target: 100, reward: 200 },
        { type: 'earnings', target: 100, reward: 75 },
        { type: 'earnings', target: 1000, reward: 500 }
      ];

      const users = await User.find({ isActive: true, isBlocked: false });
      let createdCount = 0;

      for (const user of users) {
        const userStats = await this.getUserStats(user._id);
        
        for (const milestone of milestones) {
          const hasMilestone = await this.checkMilestone(user._id, milestone.type, milestone.target);
          
          if (!hasMilestone && userStats[milestone.type] >= milestone.target) {
            await this.createMilestoneReward(user._id, milestone, userStats[milestone.type]);
            createdCount++;
          }
        }
      }

      console.log(`✅ Created ${createdCount} milestone rewards`);
      return createdCount;
    } catch (error) {
      console.error('❌ Error creating milestone rewards:', error);
      throw error;
    }
  }

  /**
   * Get user statistics for milestone checking
   */
  async getUserStats(userId) {
    try {
      const sessions = await MiningSession.find({ userId });
      
      return {
        hashes: sessions.reduce((sum, s) => sum + s.hashesCompleted, 0),
        sessions: sessions.length,
        earnings: sessions.reduce((sum, s) => sum + s.earnings, 0)
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      return { hashes: 0, sessions: 0, earnings: 0 };
    }
  }

  /**
   * Check if user already has a milestone achievement
   */
  async checkMilestone(userId, type, target) {
    try {
      const achievement = await Reward.findOne({
        userId,
        type: 'milestone',
        'details.achievement.title': { $regex: `${type}.*${target}`, $options: 'i' }
      });
      
      return !!achievement;
    } catch (error) {
      console.error('Error checking milestone:', error);
      return false;
    }
  }

  /**
   * Create a milestone reward
   */
  async createMilestoneReward(userId, milestone, currentValue) {
    try {
      const reward = new Reward({
        userId,
        type: 'milestone',
        amount: milestone.reward,
        source: 'achievement',
        status: 'pending',
        details: {
          achievement: {
            title: `${milestone.type.charAt(0).toUpperCase() + milestone.type.slice(1)} Milestone Reached`,
            description: `Achieved ${currentValue.toLocaleString()} ${milestone.type}`,
            level: this.getAchievementLevel(milestone.reward)
          }
        }
      });

      await reward.save();
      return reward;
    } catch (error) {
      console.error('Error creating milestone reward:', error);
    }
  }

  /**
   * Get achievement level based on reward amount
   */
  getAchievementLevel(rewardAmount) {
    if (rewardAmount >= 500) return 'diamond';
    if (rewardAmount >= 200) return 'platinum';
    if (rewardAmount >= 100) return 'gold';
    if (rewardAmount >= 50) return 'silver';
    return 'bronze';
  }

  /**
   * Calculate total rewards distributed in a period
   */
  async getRewardsSummary(period = '24h') {
    try {
      let timeFilter = {};
      const now = new Date();
      
      switch (period) {
        case '1h':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 60 * 60 * 1000) } };
          break;
        case '24h':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
          break;
        case '7d':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
          break;
        case '30d':
          timeFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
          break;
      }

      const summary = await Reward.aggregate([
        { $match: timeFilter },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' }
          }
        }
      ]);

      const totalRewards = await Reward.countDocuments(timeFilter);
      const totalAmount = summary.reduce((sum, item) => sum + item.totalAmount, 0);

      return {
        period,
        totalRewards,
        totalAmount,
        statusBreakdown: summary,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error getting rewards summary:', error);
      throw error;
    }
  }

  /**
   * Clean up expired rewards
   */
  async cleanupExpiredRewards() {
    try {
      const expiredRewards = await Reward.find({
        status: 'confirmed',
        expiresAt: { $lt: new Date() },
        claimedAt: { $exists: false }
      });

      let cleanedCount = 0;

      for (const reward of expiredRewards) {
        reward.status = 'cancelled';
        reward.metadata = {
          ...reward.metadata,
          expirationReason: 'Expired',
          expiredAt: new Date()
        };
        await reward.save();
        cleanedCount++;
      }

      console.log(`🧹 Cleaned up ${cleanedCount} expired rewards`);
      return cleanedCount;
    } catch (error) {
      console.error('❌ Error cleaning up expired rewards:', error);
      throw error;
    }
  }
}

module.exports = RewardDistributor;