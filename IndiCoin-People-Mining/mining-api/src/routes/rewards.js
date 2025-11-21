const express = require('express');
const { Reward, User } = require('../models');
const router = express.Router();

/**
 * @route GET /api/rewards
 * @desc Get user's rewards
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const skip = (page - 1) * limit;

    const filter = { userId: req.user.userId };
    if (status) filter.status = status;
    if (type) filter.type = type;

    const rewards = await Reward.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Reward.countDocuments(filter);

    res.json({
      success: true,
      data: {
        rewards,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / limit),
          count: rewards.length,
          totalDocuments: total
        }
      }
    });

  } catch (error) {
    console.error('Rewards fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rewards'
    });
  }
});

/**
 * @route GET /api/rewards/stats
 * @desc Get reward statistics for user
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get all user rewards
    const rewards = await Reward.find({ userId });

    // Calculate statistics
    const totalRewards = rewards.length;
    const pendingRewards = rewards.filter(r => r.status === 'pending').length;
    const confirmedRewards = rewards.filter(r => r.status === 'confirmed').length;
    const claimedRewards = rewards.filter(r => r.status === 'claimed').length;
    const totalAmount = rewards.reduce((sum, r) => sum + r.amount, 0);
    const claimedAmount = rewards
      .filter(r => r.status === 'claimed')
      .reduce((sum, r) => sum + r.amount, 0);
    const pendingAmount = rewards
      .filter(r => r.status === 'confirmed')
      .reduce((sum, r) => sum + r.amount, 0);

    // Reward type distribution
    const typeStats = {
      mining: rewards.filter(r => r.type === 'mining').length,
      daily: rewards.filter(r => r.type === 'daily').length,
      referral: rewards.filter(r => r.type === 'referral').length,
      bonus: rewards.filter(r => r.type === 'bonus').length,
      milestone: rewards.filter(r => r.type === 'milestone').length
    };

    // Recent activity
    const recentRewards = rewards
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    const stats = {
      overview: {
        totalRewards,
        pendingRewards,
        confirmedRewards,
        claimedRewards,
        totalAmount,
        claimedAmount,
        pendingAmount
      },
      typeDistribution: typeStats,
      recentRewards
    };

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reward statistics'
    });
  }
});

/**
 * @route POST /api/rewards/claim
 * @desc Claim a specific reward
 */
router.post('/claim', authenticateToken, async (req, res) => {
  try {
    const { rewardId } = req.body;

    const reward = await Reward.findOne({
      _id: rewardId,
      userId: req.user.userId,
      status: 'confirmed'
    });

    if (!reward) {
      return res.status(404).json({
        success: false,
        error: 'Confirmed reward not found'
      });
    }

    if (reward.claimedAt) {
      return res.status(409).json({
        success: false,
        error: 'Reward already claimed'
      });
    }

    if (reward.expiresAt && new Date() > reward.expiresAt) {
      return res.status(400).json({
        success: false,
        error: 'Reward has expired'
      });
    }

    // Mark as claimed
    reward.status = 'claimed';
    reward.claimedAt = new Date();
    await reward.save();

    // Update user's claimed earnings
    const user = await User.findById(req.user.userId);
    user.claimedEarnings += reward.amount;
    await user.save();

    res.json({
      success: true,
      message: 'Reward claimed successfully',
      data: {
        reward: {
          _id: reward._id,
          type: reward.type,
          amount: reward.amount,
          claimedAt: reward.claimedAt
        }
      }
    });

  } catch (error) {
    console.error('Reward claim error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to claim reward'
    });
  }
});

/**
 * @route POST /api/rewards/claim-all
 * @desc Claim all confirmed rewards
 */
router.post('/claim-all', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find all confirmed rewards that haven't expired
    const rewardsToClaim = await Reward.find({
      userId,
      status: 'confirmed',
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } }
      ],
      claimedAt: { $exists: false }
    });

    if (rewardsToClaim.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No claimable rewards found'
      });
    }

    // Calculate total amount
    const totalAmount = rewardsToClaim.reduce((sum, reward) => sum + reward.amount, 0);

    // Mark all as claimed
    await Promise.all(rewardsToClaim.map(async (reward) => {
      reward.status = 'claimed';
      reward.claimedAt = new Date();
      return reward.save();
    }));

    // Update user's claimed earnings
    const user = await User.findById(userId);
    user.claimedEarnings += totalAmount;
    await user.save();

    res.json({
      success: true,
      message: 'All rewards claimed successfully',
      data: {
        claimedCount: rewardsToClaim.length,
        totalAmount,
        rewards: rewardsToClaim.map(r => ({
          _id: r._id,
          type: r.type,
          amount: r.amount
        }))
      }
    });

  } catch (error) {
    console.error('Bulk claim error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to claim rewards'
    });
  }
});

/**
 * @route GET /api/rewards/:id
 * @desc Get specific reward details
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const reward = await Reward.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!reward) {
      return res.status(404).json({
        success: false,
        error: 'Reward not found'
      });
    }

    res.json({
      success: true,
      data: { reward }
    });

  } catch (error) {
    console.error('Reward fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reward'
    });
  }
});

/**
 * @route POST /api/rewards/daily-bonus
 * @desc Get daily mining bonus
 */
router.post('/daily-bonus', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if daily bonus already claimed today
    const existingBonus = await Reward.findOne({
      userId,
      type: 'daily',
      createdAt: { $gte: today }
    });

    if (existingBonus) {
      return res.status(409).json({
        success: false,
        error: 'Daily bonus already claimed today'
      });
    }

    // Create daily bonus reward
    const bonusAmount = 10; // 10 IND daily bonus
    const bonus = new Reward({
      userId,
      type: 'daily',
      amount: bonusAmount,
      source: 'daily_bonus',
      status: 'confirmed',
      details: {
        bonus: {
          reason: 'Daily login bonus',
          multiplier: 1.0
        }
      },
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days expiry
    });

    await bonus.save();

    res.json({
      success: true,
      message: 'Daily bonus claimed successfully',
      data: {
        reward: bonus
      }
    });

  } catch (error) {
    console.error('Daily bonus error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to claim daily bonus'
    });
  }
});

/**
 * @route POST /api/rewards/milestone
 * @desc Create milestone reward
 */
router.post('/milestone', authenticateToken, async (req, res) => {
  try {
    const { type, target, current, reward } = req.body;

    const milestone = new Reward({
      userId: req.user.userId,
      type: 'milestone',
      amount: reward.amount || 0,
      source: 'achievement',
      status: 'confirmed',
      details: {
        achievement: {
          title: `${type} Milestone Reached`,
          description: `Achieved ${current} ${type}`,
          level: 'gold'
        }
      }
    });

    await milestone.save();

    res.json({
      success: true,
      message: 'Milestone reward created',
      data: { reward: milestone }
    });

  } catch (error) {
    console.error('Milestone reward error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create milestone reward'
    });
  }
});

/**
 * @route DELETE /api/rewards/:id
 * @desc Cancel a pending reward
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const reward = await Reward.findOne({
      _id: req.params.id,
      userId: req.user.userId,
      status: 'pending'
    });

    if (!reward) {
      return res.status(404).json({
        success: false,
        error: 'Pending reward not found'
      });
    }

    reward.status = 'cancelled';
    await reward.save();

    res.json({
      success: true,
      message: 'Reward cancelled successfully'
    });

  } catch (error) {
    console.error('Reward cancellation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel reward'
    });
  }
});

/**
 * Authentication middleware
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access token required'
    });
  }

  const jwt = require('jsonwebtoken');
  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
    req.user = user;
    next();
  });
}

module.exports = router;