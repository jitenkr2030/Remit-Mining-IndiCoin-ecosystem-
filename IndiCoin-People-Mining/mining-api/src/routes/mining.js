const express = require('express');
const { MiningSession, Reward, User } = require('../models');
const router = express.Router();

/**
 * @route POST /api/mining/start
 * @desc Start a new mining session
 */
router.post('/start', authenticateToken, async (req, res) => {
  try {
    const { sessionType, deviceInfo } = req.body;
    
    if (!sessionType || !['mobile', 'browser', 'api'].includes(sessionType)) {
      return res.status(400).json({
        success: false,
        error: 'Valid session type is required (mobile, browser, api)'
      });
    }

    // Check for existing active session
    const existingSession = await MiningSession.findOne({
      userId: req.user.userId,
      status: 'active'
    });

    if (existingSession) {
      return res.status(409).json({
        success: false,
        error: 'An active mining session already exists',
        sessionId: existingSession._id
      });
    }

    // Create new mining session
    const session = new MiningSession({
      userId: req.user.userId,
      sessionType,
      deviceInfo: {
        processor: deviceInfo?.processor,
        cpuCores: deviceInfo?.cpuCores,
        ram: deviceInfo?.ram,
        batteryLevel: deviceInfo?.batteryLevel,
        networkType: deviceInfo?.networkType,
        os: deviceInfo?.os,
        appVersion: deviceInfo?.appVersion
      },
      status: 'active'
    });

    await session.save();

    res.status(201).json({
      success: true,
      message: 'Mining session started successfully',
      data: { session }
    });

  } catch (error) {
    console.error('Mining start error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start mining session'
    });
  }
});

/**
 * @route POST /api/mining/stop
 * @desc Stop an active mining session
 */
router.post('/stop', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await MiningSession.findOne({
      _id: sessionId,
      userId: req.user.userId,
      status: 'active'
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Active mining session not found'
      });
    }

    // Update session
    session.endTime = new Date();
    session.status = 'completed';
    session.duration = Math.floor((session.endTime - session.startTime) / 1000);

    await session.save();

    // Calculate and create reward
    const earnings = calculateMiningReward(session);
    if (earnings > 0) {
      const reward = new Reward({
        userId: req.user.userId,
        sessionId: session._id,
        type: 'mining',
        amount: earnings,
        source: 'mining_session',
        status: 'confirmed',
        details: {
          miningStats: {
            duration: session.duration,
            hashesCompleted: session.hashesCompleted,
            difficulty: session.difficulty
          }
        }
      });

      await reward.save();

      // Update user earnings
      const user = await User.findById(req.user.userId);
      user.totalEarnings += earnings;
      await user.save();
    }

    res.json({
      success: true,
      message: 'Mining session stopped successfully',
      data: { 
        session,
        reward: earnings > 0 ? { amount: earnings } : null
      }
    });

  } catch (error) {
    console.error('Mining stop error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to stop mining session'
    });
  }
});

/**
 * @route POST /api/mining/submit-hash
 * @desc Submit mining hash results
 */
router.post('/submit-hash', authenticateToken, async (req, res) => {
  try {
    const { sessionId, hashesCompleted, validHashes, performance } = req.body;

    const session = await MiningSession.findOne({
      _id: sessionId,
      userId: req.user.userId,
      status: 'active'
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Active mining session not found'
      });
    }

    // Update session with hash results
    session.hashesCompleted += hashesCompleted || 0;
    session.validHashes += validHashes || 0;

    if (performance) {
      session.performance = {
        ...session.performance,
        ...performance,
        avgHashRate: performance.avgHashRate || session.performance?.avgHashRate,
        maxHashRate: performance.maxHashRate || session.performance?.maxHashRate,
        efficiency: performance.efficiency || session.performance?.efficiency
      };
    }

    await session.save();

    res.json({
      success: true,
      message: 'Hash results submitted successfully',
      data: {
        sessionId: session._id,
        totalHashes: session.hashesCompleted,
        validHashes: session.validHashes,
        efficiency: session.performance?.efficiency
      }
    });

  } catch (error) {
    console.error('Hash submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit hash results'
    });
  }
});

/**
 * @route GET /api/mining/sessions
 * @desc Get user's mining sessions
 */
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = { userId: req.user.userId };
    if (status) filter.status = status;

    const sessions = await MiningSession.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await MiningSession.countDocuments(filter);

    res.json({
      success: true,
      data: {
        sessions,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / limit),
          count: sessions.length,
          totalDocuments: total
        }
      }
    });

  } catch (error) {
    console.error('Sessions fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mining sessions'
    });
  }
});

/**
 * @route GET /api/mining/sessions/:id
 * @desc Get specific mining session
 */
router.get('/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const session = await MiningSession.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Mining session not found'
      });
    }

    res.json({
      success: true,
      data: { session }
    });

  } catch (error) {
    console.error('Session fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mining session'
    });
  }
});

/**
 * @route GET /api/mining/stats
 * @desc Get mining statistics for user
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user's mining sessions
    const sessions = await MiningSession.find({ userId });
    
    // Calculate statistics
    const totalSessions = sessions.length;
    const activeSessions = sessions.filter(s => s.status === 'active').length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;
    const totalHashes = sessions.reduce((sum, s) => sum + s.hashesCompleted, 0);
    const totalValidHashes = sessions.reduce((sum, s) => sum + s.validHashes, 0);
    const totalEarnings = sessions.reduce((sum, s) => sum + s.earnings, 0);
    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);

    // Session type distribution
    const sessionTypes = {
      mobile: sessions.filter(s => s.sessionType === 'mobile').length,
      browser: sessions.filter(s => s.sessionType === 'browser').length,
      api: sessions.filter(s => s.sessionType === 'api').length
    };

    // Performance metrics
    const avgHashRate = totalDuration > 0 ? totalHashes / totalDuration : 0;
    const avgEfficiency = totalHashes > 0 ? (totalValidHashes / totalHashes) * 100 : 0;

    const stats = {
      overview: {
        totalSessions,
        activeSessions,
        completedSessions,
        totalHashes,
        totalValidHashes,
        totalEarnings,
        avgHashRate,
        avgEfficiency
      },
      sessionTypes,
      recentSessions: sessions
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
    };

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch mining statistics'
    });
  }
});

/**
 * @route POST /api/mining/pause
 * @desc Pause an active mining session
 */
router.post('/pause', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await MiningSession.findOne({
      _id: sessionId,
      userId: req.user.userId,
      status: 'active'
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Active mining session not found'
      });
    }

    session.status = 'paused';
    await session.save();

    res.json({
      success: true,
      message: 'Mining session paused successfully',
      data: { session }
    });

  } catch (error) {
    console.error('Mining pause error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to pause mining session'
    });
  }
});

/**
 * @route POST /api/mining/resume
 * @desc Resume a paused mining session
 */
router.post('/resume', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await MiningSession.findOne({
      _id: sessionId,
      userId: req.user.userId,
      status: 'paused'
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Paused mining session not found'
      });
    }

    session.status = 'active';
    await session.save();

    res.json({
      success: true,
      message: 'Mining session resumed successfully',
      data: { session }
    });

  } catch (error) {
    console.error('Mining resume error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to resume mining session'
    });
  }
});

/**
 * Helper function to calculate mining rewards
 */
function calculateMiningReward(session) {
  if (session.status !== 'completed') return 0;
  
  const baseReward = 0.1; // Base IND per valid hash
  const difficultyMultiplier = {
    easy: 0.5,
    medium: 1.0,
    hard: 1.5,
    expert: 2.0
  };
  
  const multiplier = difficultyMultiplier[session.difficulty] || 1.0;
  const efficiency = session.hashesCompleted > 0 ? 
    (session.validHashes / session.hashesCompleted) : 0;
  
  const reward = session.validHashes * baseReward * multiplier * efficiency;
  
  // Update session earnings
  session.earnings = reward;
  
  return reward;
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