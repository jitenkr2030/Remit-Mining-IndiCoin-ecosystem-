const express = require('express');
const { MiningSession, User } = require('../models');
const router = express.Router();

/**
 * @route GET /api/pools
 * @desc Get all available mining pools
 */
router.get('/', async (req, res) => {
  try {
    const pools = [
      {
        id: 'public',
        name: 'IndiCoin Public Pool',
        description: 'Default public mining pool for all users',
        difficulty: 'medium',
        minHashRate: 1000,
        rewardRate: 1.0,
        activeMiners: 0,
        networkHashRate: 0,
        fee: 0,
        status: 'active'
      },
      {
        id: 'bronze',
        name: 'Bronze Pool',
        description: 'Beginner-friendly pool with lower difficulty',
        difficulty: 'easy',
        minHashRate: 500,
        rewardRate: 0.8,
        activeMiners: 0,
        networkHashRate: 0,
        fee: 0,
        status: 'active'
      },
      {
        id: 'silver',
        name: 'Silver Pool',
        description: 'Intermediate pool for experienced miners',
        difficulty: 'medium',
        minHashRate: 2000,
        rewardRate: 1.2,
        activeMiners: 0,
        networkHashRate: 0,
        fee: 1,
        status: 'active'
      },
      {
        id: 'gold',
        name: 'Gold Pool',
        description: 'Advanced pool for high-performance miners',
        difficulty: 'hard',
        minHashRate: 5000,
        rewardRate: 1.5,
        activeMiners: 0,
        networkHashRate: 0,
        fee: 2,
        status: 'active'
      },
      {
        id: 'premium',
        name: 'Premium Pool',
        description: 'Exclusive pool for diamond level miners',
        difficulty: 'expert',
        minHashRate: 10000,
        rewardRate: 2.0,
        activeMiners: 0,
        networkHashRate: 0,
        fee: 3,
        status: 'active'
      }
    ];

    // Get real-time pool statistics
    for (let pool of pools) {
      const poolStats = await getPoolStats(pool.id);
      pool.activeMiners = poolStats.activeMiners;
      pool.networkHashRate = poolStats.networkHashRate;
      pool.avgHashRate = poolStats.avgHashRate;
    }

    res.json({
      success: true,
      data: { pools }
    });

  } catch (error) {
    console.error('Pools fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mining pools'
    });
  }
});

/**
 * @route GET /api/pools/:id
 * @desc Get specific pool details
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const poolInfo = {
      public: {
        id: 'public',
        name: 'IndiCoin Public Pool',
        description: 'Default public mining pool for all users',
        difficulty: 'medium',
        minHashRate: 1000,
        rewardRate: 1.0,
        fee: 0,
        requirements: 'None',
        features: ['No fees', 'Beginner friendly', '24/7 support']
      },
      bronze: {
        id: 'bronze',
        name: 'Bronze Pool',
        description: 'Beginner-friendly pool with lower difficulty',
        difficulty: 'easy',
        minHashRate: 500,
        rewardRate: 0.8,
        fee: 0,
        requirements: 'Bronze level or higher',
        features: ['Low difficulty', 'No fees', 'Tutorial support']
      },
      silver: {
        id: 'silver',
        name: 'Silver Pool',
        description: 'Intermediate pool for experienced miners',
        difficulty: 'medium',
        minHashRate: 2000,
        rewardRate: 1.2,
        fee: 1,
        requirements: 'Silver level or higher',
        features: ['Medium difficulty', 'Higher rewards', 'Priority support']
      },
      gold: {
        id: 'gold',
        name: 'Gold Pool',
        description: 'Advanced pool for high-performance miners',
        difficulty: 'hard',
        minHashRate: 5000,
        rewardRate: 1.5,
        fee: 2,
        requirements: 'Gold level or higher',
        features: ['High difficulty', 'Premium rewards', 'Dedicated support']
      },
      premium: {
        id: 'premium',
        name: 'Premium Pool',
        description: 'Exclusive pool for diamond level miners',
        difficulty: 'expert',
        minHashRate: 10000,
        rewardRate: 2.0,
        fee: 3,
        requirements: 'Diamond level only',
        features: ['Expert difficulty', 'Maximum rewards', 'VIP support']
      }
    };

    const pool = poolInfo[id];
    if (!pool) {
      return res.status(404).json({
        success: false,
        error: 'Mining pool not found'
      });
    }

    // Get real-time statistics
    const stats = await getPoolStats(id);
    
    res.json({
      success: true,
      data: {
        pool,
        stats
      }
    });

  } catch (error) {
    console.error('Pool fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pool details'
    });
  }
});

/**
 * @route POST /api/pools/:id/join
 * @desc Join a mining pool
 */
router.post('/:id/join', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get user information
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if user can join this pool
    const canJoin = await checkPoolAccess(id, user.minerLevel);
    if (!canJoin) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient mining level to join this pool'
      });
    }

    // Check for active session
    const activeSession = await MiningSession.findOne({
      userId: req.user.userId,
      status: 'active'
    });

    if (activeSession) {
      return res.status(409).json({
        success: false,
        error: 'Active mining session already exists',
        sessionId: activeSession._id
      });
    }

    // Create new mining session for this pool
    const session = new MiningSession({
      userId: req.user.userId,
      sessionType: 'mobile',
      status: 'active',
      difficulty: getPoolDifficulty(id),
      deviceInfo: {
        os: req.body.deviceInfo?.os,
        appVersion: req.body.deviceInfo?.appVersion
      }
    });

    await session.save();

    res.json({
      success: true,
      message: `Joined ${id} pool successfully`,
      data: {
        session,
        pool: {
          id,
          name: getPoolName(id),
          difficulty: getPoolDifficulty(id)
        }
      }
    });

  } catch (error) {
    console.error('Pool join error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to join mining pool'
    });
  }
});

/**
 * @route GET /api/pools/:id/miners
 * @desc Get list of miners in a pool
 */
router.get('/:id/miners', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const sessions = await MiningSession.find({
      status: 'active',
      difficulty: getPoolDifficulty(id)
    })
    .populate('userId', 'name minerLevel')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await MiningSession.countDocuments({
      status: 'active',
      difficulty: getPoolDifficulty(id)
    });

    const miners = sessions.map(session => ({
      userId: session.userId._id,
      name: session.userId.name,
      minerLevel: session.userId.minerLevel,
      sessionType: session.sessionType,
      hashrate: session.performance?.avgHashRate || 0,
      joinedAt: session.createdAt
    }));

    res.json({
      success: true,
      data: {
        miners,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / limit),
          count: miners.length,
          totalDocuments: total
        }
      }
    });

  } catch (error) {
    console.error('Pool miners fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pool miners'
    });
  }
});

/**
 * @route GET /api/pools/:id/stats
 * @desc Get pool statistics
 */
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    const stats = await getPoolStats(id);
    
    res.json({
      success: true,
      data: {
        poolId: id,
        stats
      }
    });

  } catch (error) {
    console.error('Pool stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pool statistics'
    });
  }
});

/**
 * Helper function to get pool statistics
 */
async function getPoolStats(poolId) {
  const difficulty = getPoolDifficulty(poolId);
  
  const activeSessions = await MiningSession.find({
    status: 'active',
    difficulty
  });

  const totalHashRate = activeSessions.reduce((sum, session) => {
    return sum + (session.performance?.avgHashRate || 0);
  }, 0);

  return {
    activeMiners: activeSessions.length,
    networkHashRate: totalHashRate,
    avgHashRate: activeSessions.length > 0 ? totalHashRate / activeSessions.length : 0
  };
}

/**
 * Helper function to check pool access requirements
 */
async function checkPoolAccess(poolId, userLevel) {
  const requirements = {
    public: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    bronze: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    silver: ['silver', 'gold', 'platinum', 'diamond'],
    gold: ['gold', 'platinum', 'diamond'],
    premium: ['diamond']
  };

  return requirements[poolId]?.includes(userLevel) || false;
}

/**
 * Helper function to get pool difficulty
 */
function getPoolDifficulty(poolId) {
  const difficulties = {
    public: 'medium',
    bronze: 'easy',
    silver: 'medium',
    gold: 'hard',
    premium: 'expert'
  };
  
  return difficulties[poolId] || 'medium';
}

/**
 * Helper function to get pool name
 */
function getPoolName(poolId) {
  const names = {
    public: 'IndiCoin Public Pool',
    bronze: 'Bronze Pool',
    silver: 'Silver Pool',
    gold: 'Gold Pool',
    premium: 'Premium Pool'
  };
  
  return names[poolId] || 'Unknown Pool';
}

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