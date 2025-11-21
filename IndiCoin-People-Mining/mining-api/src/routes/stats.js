const express = require('express');
const { NetworkStats, MiningSession, User, Reward } = require('../models');
const router = express.Router();

/**
 * @route GET /api/stats/network
 * @desc Get current network statistics
 */
router.get('/network', async (req, res) => {
  try {
    const { period = '24h' } = req.query;
    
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
      default:
        timeFilter = { timestamp: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
    }

    const stats = await NetworkStats.find(timeFilter)
      .sort({ timestamp: -1 })
      .limit(100);

    if (stats.length === 0) {
      // Return default stats if no data exists
      return res.json({
        success: true,
        data: {
          current: {
            activeMiners: 0,
            networkHashRate: 0,
            totalHashes: 0,
            totalRewards: 0,
            difficulty: {
              current: 1000000,
              adjustment: 0,
              nextEstimate: 1000000
            }
          },
          trend: [],
          period
        }
      });
    }

    const current = stats[0];
    const trend = stats.slice(0, 24); // Last 24 data points

    res.json({
      success: true,
      data: {
        current,
        trend,
        period
      }
    });

  } catch (error) {
    console.error('Network stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch network statistics'
    });
  }
});

/**
 * @route GET /api/stats/leaderboard
 * @desc Get mining leaderboard
 */
router.get('/leaderboard', async (req, res) => {
  try {
    const { type = 'earnings', period = '30d', limit = 50 } = req.query;
    
    let timeFilter = {};
    const now = new Date();
    
    switch (period) {
      case '7d':
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case 'all':
      default:
        timeFilter = {};
    }

    let leaderboard = [];
    
    if (type === 'earnings') {
      // Get top earners
      leaderboard = await User.find({
        isActive: true,
        isBlocked: false
      })
      .sort({ totalEarnings: -1 })
      .limit(parseInt(limit))
      .select('name totalEarnings minerLevel referralCode');
    } else if (type === 'hashes') {
      // Get top hashers
      const sessions = await MiningSession.aggregate([
        { $match: { ...timeFilter, status: 'completed' } },
        {
          $group: {
            _id: '$userId',
            totalHashes: { $sum: '$hashesCompleted' },
            validHashes: { $sum: '$validHashes' },
            totalEarnings: { $sum: '$earnings' },
            sessionCount: { $sum: 1 }
          }
        },
        { $sort: { totalHashes: -1 } },
        { $limit: parseInt(limit) },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            name: '$user.name',
            totalEarnings: 1,
            totalHashes: 1,
            validHashes: 1,
            sessionCount: 1,
            minerLevel: '$user.minerLevel'
          }
        }
      ]);
      leaderboard = sessions;
    }

    // Add rank to each entry
    leaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

    res.json({
      success: true,
      data: {
        leaderboard,
        type,
        period,
        totalUsers: leaderboard.length
      }
    });

  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
});

/**
 * @route GET /api/stats/global
 * @desc Get global mining statistics
 */
router.get('/global', async (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get current active sessions
    const activeSessions = await MiningSession.countDocuments({
      status: 'active'
    });

    // Get total users
    const totalUsers = await User.countDocuments({
      isActive: true,
      isBlocked: false
    });

    // Get 24h statistics
    const stats24h = await MiningSession.aggregate([
      {
        $match: {
          createdAt: { $gte: last24h }
        }
      },
      {
        $group: {
          _id: null,
          totalHashes: { $sum: '$hashesCompleted' },
          validHashes: { $sum: '$validHashes' },
          totalEarnings: { $sum: '$earnings' },
          sessionCount: { $sum: 1 }
        }
      }
    ]);

    // Get 7d statistics
    const stats7d = await Reward.aggregate([
      {
        $match: {
          createdAt: { $gte: last7d }
        }
      },
      {
        $group: {
          _id: null,
          totalRewards: { $sum: '$amount' },
          rewardCount: { $sum: 1 }
        }
      }
    ]);

    // Calculate averages
    const avgHashRate24h = stats24h[0] ? 
      stats24h[0].totalHashes / (24 * 60 * 60) : 0; // hashes per second

    const globalStats = {
      current: {
        activeSessions,
        activeMiners: activeSessions, // Assuming one miner per active session
        totalUsers
      },
      '24h': {
        totalHashes: stats24h[0]?.totalHashes || 0,
        validHashes: stats24h[0]?.validHashes || 0,
        totalEarnings: stats24h[0]?.totalEarnings || 0,
        sessionCount: stats24h[0]?.sessionCount || 0,
        avgHashRate: avgHashRate24h
      },
      '7d': {
        totalRewards: stats7d[0]?.totalRewards || 0,
        rewardCount: stats7d[0]?.rewardCount || 0
      }
    };

    res.json({
      success: true,
      data: globalStats
    });

  } catch (error) {
    console.error('Global stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch global statistics'
    });
  }
});

/**
 * @route GET /api/stats/difficulty
 * @desc Get current mining difficulty
 */
router.get('/difficulty', async (req, res) => {
  try {
    const latestStats = await NetworkStats.findOne()
      .sort({ timestamp: -1 });

    if (!latestStats) {
      return res.json({
        success: true,
        data: {
          current: 1000000,
          adjustment: 0,
          nextEstimate: 1000000,
          timestamp: new Date(),
          message: 'Default difficulty - no network data available'
        }
      });
    }

    res.json({
      success: true,
      data: {
        current: latestStats.difficulty.current,
        adjustment: latestStats.difficulty.adjustment,
        nextEstimate: latestStats.difficulty.nextEstimate,
        timestamp: latestStats.timestamp,
        networkHashRate: latestStats.networkHashRate
      }
    });

  } catch (error) {
    console.error('Difficulty fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mining difficulty'
    });
  }
});

/**
 * @route POST /api/stats/update
 * @desc Update network statistics
 */
router.post('/update', async (req, res) => {
  try {
    const {
      activeMiners,
      totalHashes,
      networkHashRate,
      totalRewards,
      averageHashRate,
      deviceDistribution,
      geographicDistribution,
      difficulty
    } = req.body;

    const stats = new NetworkStats({
      activeMiners,
      totalHashes,
      networkHashRate,
      totalRewards,
      averageHashRate,
      deviceDistribution: deviceDistribution || {
        mobile: 0,
        browser: 0,
        desktop: 0
      },
      geographicDistribution: geographicDistribution || {
        India: 0,
        Other: 0
      },
      difficulty: difficulty || {
        current: 1000000,
        adjustment: 0,
        nextEstimate: 1000000
      }
    });

    await stats.save();

    res.json({
      success: true,
      message: 'Network statistics updated successfully',
      data: { stats }
    });

  } catch (error) {
    console.error('Stats update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update network statistics'
    });
  }
});

/**
 * @route GET /api/stats/user/:userId
 * @desc Get user-specific statistics (admin only)
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify admin access here (not implemented in this example)
    // if (!req.user.isAdmin) { ... }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get user mining sessions
    const sessions = await MiningSession.find({ userId });
    
    // Get user rewards
    const rewards = await Reward.find({ userId });

    const userStats = {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        minerLevel: user.minerLevel,
        totalEarnings: user.totalEarnings,
        isVerified: user.isVerified
      },
      mining: {
        totalSessions: sessions.length,
        activeSessions: sessions.filter(s => s.status === 'active').length,
        totalHashes: sessions.reduce((sum, s) => sum + s.hashesCompleted, 0),
        validHashes: sessions.reduce((sum, s) => sum + s.validHashes, 0),
        totalEarnings: sessions.reduce((sum, s) => sum + s.earnings, 0)
      },
      rewards: {
        totalRewards: rewards.length,
        totalAmount: rewards.reduce((sum, r) => sum + r.amount, 0),
        claimedAmount: rewards
          .filter(r => r.status === 'claimed')
          .reduce((sum, r) => sum + r.amount, 0)
      }
    };

    res.json({
      success: true,
      data: userStats
    });

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user statistics'
    });
  }
});

/**
 * @route GET /api/stats/device-distribution
 * @desc Get device type distribution
 */
router.get('/device-distribution', async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let timeFilter = {};
    const now = new Date();
    
    switch (period) {
      case '24h':
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
        break;
      case '7d':
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      default:
        timeFilter = {};
    }

    const distribution = await MiningSession.aggregate([
      { $match: timeFilter },
      {
        $group: {
          _id: '$sessionType',
          count: { $sum: 1 }
        }
      }
    ]);

    const deviceStats = distribution.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        distribution: deviceStats,
        period
      }
    });

  } catch (error) {
    console.error('Device distribution error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch device distribution'
    });
  }
});

module.exports = router;