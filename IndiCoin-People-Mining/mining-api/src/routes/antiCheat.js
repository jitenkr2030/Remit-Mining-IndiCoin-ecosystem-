const express = require('express');
const { MiningSession, User } = require('../models');
const router = express.Router();

/**
 * @route POST /api/security/device-verify
 * @desc Verify device fingerprint and security
 */
router.post('/device-verify', authenticateToken, async (req, res) => {
  try {
    const { deviceFingerprint, deviceInfo } = req.body;
    
    if (!deviceFingerprint) {
      return res.status(400).json({
        success: false,
        error: 'Device fingerprint is required'
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if device is registered
    const deviceVerified = user.deviceFingerprint === deviceFingerprint;
    
    // Additional security checks
    const securityChecks = await performSecurityChecks(deviceInfo, deviceFingerprint);

    res.json({
      success: true,
      data: {
        deviceVerified,
        securityChecks,
        deviceRegistered: !!user.deviceFingerprint
      }
    });

  } catch (error) {
    console.error('Device verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Device verification failed'
    });
  }
});

/**
 * @route POST /api/security/report-suspicious
 * @desc Report suspicious activity
 */
router.post('/report-suspicious', authenticateToken, async (req, res) => {
  try {
    const { sessionId, type, description, evidence } = req.body;
    
    const session = await MiningSession.findOne({
      _id: sessionId,
      userId: req.user.userId
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Mining session not found'
      });
    }

    // Update session with suspicious activity flag
    session.security.suspiciousActivity = true;
    session.security.antiCheat.fingerprint = evidence?.fingerprint || null;
    
    if (description) {
      session.notes = (session.notes || '') + ` [SUSPICIOUS: ${description}]`;
    }

    await session.save();

    // Log suspicious activity (you might want to create a separate collection for this)
    console.log(`Suspicious activity reported for user ${req.user.userId}, session ${sessionId}:`, {
      type,
      description,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Suspicious activity reported successfully',
      data: {
        sessionId,
        reportedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Suspicious activity report error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to report suspicious activity'
    });
  }
});

/**
 * @route GET /api/security/sessions/:id/validate
 * @desc Validate mining session integrity
 */
router.get('/sessions/:id/validate', async (req, res) => {
  try {
    const { id } = req.params;
    
    const session = await MiningSession.findById(id);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Mining session not found'
      });
    }

    const validation = await validateSessionIntegrity(session);

    res.json({
      success: true,
      data: {
        sessionId: id,
        validation
      }
    });

  } catch (error) {
    console.error('Session validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to validate session'
    });
  }
});

/**
 * @route POST /api/security/sessions/:id/block
 * @desc Block suspicious mining session
 */
router.post('/sessions/:id/block', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const session = await MiningSession.findById(id);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Mining session not found'
      });
    }

    // Update session status
    session.status = 'error';
    session.notes = (session.notes || '') + ` [BLOCKED: ${reason || 'Suspicious activity detected'}]`;
    
    await session.save();

    // Update user security status if needed
    const user = await User.findById(session.userId);
    if (user) {
      user.isBlocked = true;
      user.blockReason = reason || 'Suspicious mining activity';
      await user.save();
    }

    res.json({
      success: true,
      message: 'Session blocked successfully',
      data: {
        sessionId: id,
        blockedAt: new Date(),
        reason
      }
    });

  } catch (error) {
    console.error('Session block error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to block session'
    });
  }
});

/**
 * @route GET /api/security/anti-cheat/stats
 * @desc Get anti-cheat statistics
 */
router.get('/anti-cheat/stats', async (req, res) => {
  try {
    const { period = '24h' } = req.query;
    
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
      default:
        timeFilter = { createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } };
    }

    const suspiciousSessions = await MiningSession.countDocuments({
      ...timeFilter,
      'security.suspiciousActivity': true
    });

    const emulatorDetected = await MiningSession.countDocuments({
      ...timeFilter,
      'security.antiCheat.emulatorDetected': true
    });

    const totalSessions = await MiningSession.countDocuments(timeFilter);

    const stats = {
      period,
      totalSessions,
      suspiciousSessions,
      emulatorDetected,
      suspiciousRate: totalSessions > 0 ? (suspiciousSessions / totalSessions) * 100 : 0,
      emulatorRate: totalSessions > 0 ? (emulatorDetected / totalSessions) * 100 : 0
    };

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Anti-cheat stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch anti-cheat statistics'
    });
  }
});

/**
 * @route POST /api/security/challenge
 * @desc Issue security challenge to user
 */
router.post('/challenge', authenticateToken, async (req, res) => {
  try {
    const { type = 'captcha' } = req.body;
    
    const challenges = {
      captcha: generateCaptchaChallenge(),
      mathematical: generateMathChallenge(),
      pattern: generatePatternChallenge()
    };

    const challenge = challenges[type] || challenges.captcha;

    // In a real implementation, you would store this challenge temporarily
    // and verify the user's response
    const challengeId = `challenge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
      success: true,
      data: {
        challengeId,
        type,
        challenge,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
      }
    });

  } catch (error) {
    console.error('Challenge generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate security challenge'
    });
  }
});

/**
 * @route POST /api/security/challenge/verify
 * @desc Verify security challenge response
 */
router.post('/challenge/verify', authenticateToken, async (req, res) => {
  try {
    const { challengeId, response } = req.body;
    
    // In a real implementation, you would retrieve the challenge from storage
    // and verify the response. For now, we'll do basic validation.
    
    if (!challengeId || !response) {
      return res.status(400).json({
        success: false,
        error: 'Challenge ID and response are required'
      });
    }

    // Basic validation (in real implementation, you would check against stored challenge)
    const isValid = response.length > 0; // Simplified validation

    if (isValid) {
      // Mark user as security verified
      const user = await User.findById(req.user.userId);
      if (user) {
        // You might want to add a security verification timestamp
        user.security.lastPasswordChange = new Date();
        await user.save();
      }

      res.json({
        success: true,
        message: 'Security challenge verified successfully',
        data: {
          verified: true,
          verifiedAt: new Date()
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Invalid challenge response'
      });
    }

  } catch (error) {
    console.error('Challenge verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify security challenge'
    });
  }
});

/**
 * Helper function to perform security checks
 */
async function performSecurityChecks(deviceInfo, fingerprint) {
  const checks = {
    deviceKnown: true, // Would check against known devices
    emulatorDetected: false,
    rooted: false, // Would check if device is rooted
    outdatedOS: false,
    locationAnomaly: false
  };

  // Emulator detection
  if (deviceInfo) {
    checks.emulatorDetected = detectEmulator(deviceInfo);
    checks.rooted = detectRooted(deviceInfo);
    checks.outdatedOS = detectOutdatedOS(deviceInfo);
  }

  // Location anomaly check (simplified)
  // In real implementation, you would compare with user's typical location

  return checks;
}

/**
 * Helper function to validate session integrity
 */
async function validateSessionIntegrity(session) {
  const validation = {
    valid: true,
    issues: [],
    score: 100
  };

  // Check for unrealistic hash rates
  const hashrate = session.performance?.avgHashRate || 0;
  if (hashrate > 100000) { // 100k H/s seems unrealistic for mobile
    validation.issues.push('Unrealistically high hash rate detected');
    validation.score -= 20;
  }

  // Check for suspicious timing patterns
  const duration = session.duration || 0;
  if (duration > 0 && (session.hashesCompleted / duration) > 1000) {
    validation.issues.push('Unrealistic hash completion rate');
    validation.score -= 15;
  }

  // Check for emulator detection
  if (session.security?.antiCheat?.emulatorDetected) {
    validation.issues.push('Emulator detected');
    validation.score -= 30;
  }

  validation.valid = validation.issues.length === 0;
  
  return validation;
}

/**
 * Helper function to detect emulator
 */
function detectEmulator(deviceInfo) {
  if (!deviceInfo) return false;
  
  // Check for common emulator indicators
  const emulatorIndicators = [
    'emulator',
    'sdk',
    'virtual',
    'genymotion',
    'bluestacks'
  ];
  
  const model = (deviceInfo.model || '').toLowerCase();
  const brand = (deviceInfo.brand || '').toLowerCase();
  
  return emulatorIndicators.some(indicator => 
    model.includes(indicator) || brand.includes(indicator)
  );
}

/**
 * Helper function to detect rooted device
 */
function detectRooted(deviceInfo) {
  // Simplified detection - in real implementation, you would check for root apps
  return false;
}

/**
 * Helper function to detect outdated OS
 */
function detectOutdatedOS(deviceInfo) {
  if (!deviceInfo?.version) return false;
  
  const version = parseFloat(deviceInfo.version);
  // Consider Android < 6.0 or iOS < 10.0 as outdated
  return version < 6.0;
}

/**
 * Helper function to generate captcha challenge
 */
function generateCaptchaChallenge() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return {
    type: 'captcha',
    image: `data:image/svg+xml;base64,${Buffer.from(`
      <svg width="200" height="80" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="80" fill="#f0f0f0"/>
        <text x="50" y="50" font-family="Arial" font-size="32" fill="#333">${result}</text>
      </svg>
    `).toString('base64')}`,
    answer: result
  };
}

/**
 * Helper function to generate math challenge
 */
function generateMathChallenge() {
  const num1 = Math.floor(Math.random() * 20) + 1;
  const num2 = Math.floor(Math.random() * 20) + 1;
  const operators = ['+', '-', '*'];
  const operator = operators[Math.floor(Math.random() * operators.length)];
  
  let answer;
  switch (operator) {
    case '+': answer = num1 + num2; break;
    case '-': answer = num1 - num2; break;
    case '*': answer = num1 * num2; break;
  }
  
  return {
    type: 'mathematical',
    question: `What is ${num1} ${operator} ${num2}?`,
    answer: answer.toString()
  };
}

/**
 * Helper function to generate pattern challenge
 */
function generatePatternChallenge() {
  const patterns = ['circle', 'square', 'triangle', 'star', 'diamond'];
  const selectedPattern = patterns[Math.floor(Math.random() * patterns.length)];
  
  return {
    type: 'pattern',
    instruction: 'Select the pattern shown below:',
    pattern: selectedPattern,
    options: patterns,
    answer: selectedPattern
  };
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