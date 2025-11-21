const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, referredBy } = req.body;
    const deviceFingerprint = req.headers['x-device-id'] || crypto.randomBytes(16).toString('hex');

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { deviceFingerprint }] 
    });
    
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User already exists with this email or device'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      deviceFingerprint,
      referredBy: referredBy || null
    });

    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Return user data (without password)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      referralCode: user.referralCode,
      minerLevel: user.minerLevel,
      totalEarnings: user.totalEarnings,
      isVerified: user.isVerified
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userData,
        token
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed'
    });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Login user
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const deviceFingerprint = req.headers['x-device-id'];

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Find user
    const user = await User.findOne({ 
      email: email.toLowerCase(),
      isActive: true,
      isBlocked: false 
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check device fingerprint for security
    if (deviceFingerprint && user.deviceFingerprint !== deviceFingerprint) {
      return res.status(403).json({
        success: false,
        error: 'Device not recognized'
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Return user data
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      referralCode: user.referralCode,
      minerLevel: user.minerLevel,
      totalEarnings: user.totalEarnings,
      netEarnings: user.netEarnings,
      claimedEarnings: user.claimedEarnings,
      isVerified: user.isVerified,
      activeReferrals: user.activeReferrals,
      referralEarnings: user.referralEarnings,
      preferences: user.preferences
    };

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userData,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

/**
 * @route GET /api/auth/profile
 * @desc Get user profile
 */
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      referralCode: user.referralCode,
      minerLevel: user.minerLevel,
      totalEarnings: user.totalEarnings,
      netEarnings: user.netEarnings,
      claimedEarnings: user.claimedEarnings,
      isVerified: user.isVerified,
      verificationStatus: user.verificationStatus,
      kycStatus: user.kycStatus,
      activeReferrals: user.activeReferrals,
      totalReferrals: user.totalReferrals,
      referralEarnings: user.referralEarnings,
      preferences: user.preferences,
      security: {
        twoFactorEnabled: user.security.twoFactorEnabled,
        biometricEnabled: user.security.biometricEnabled,
        lastPasswordChange: user.security.lastPasswordChange
      },
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt
    };

    res.json({
      success: true,
      data: { user: userData }
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 */
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, preferences } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { 
        user: {
          name: user.name,
          phone: user.phone,
          preferences: user.preferences
        }
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile'
    });
  }
});

/**
 * @route GET /api/auth/referrals
 * @desc Get user referrals
 */
router.get('/referrals', authenticateToken, async (req, res) => {
  try {
    const { ReferralTransaction } = require('../models');
    
    // Get referral transactions
    const transactions = await ReferralTransaction.find({ 
      referrerId: req.user.userId 
    }).populate('referredUserId', 'name email createdAt');

    // Calculate stats
    const stats = {
      totalReferrals: transactions.length,
      confirmedReferrals: transactions.filter(t => t.status === 'confirmed').length,
      paidReferrals: transactions.filter(t => t.status === 'paid').length,
      totalEarnings: transactions.reduce((sum, t) => sum + t.referrerBonus, 0),
      pendingEarnings: transactions
        .filter(t => t.status === 'confirmed')
        .reduce((sum, t) => sum + t.referrerBonus, 0)
    };

    res.json({
      success: true,
      data: {
        stats,
        transactions
      }
    });

  } catch (error) {
    console.error('Referrals fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch referrals'
    });
  }
});

/**
 * @route POST /api/auth/verify-device
 * @desc Verify device fingerprint
 */
router.post('/verify-device', authenticateToken, async (req, res) => {
  try {
    const { deviceFingerprint } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.deviceFingerprint = deviceFingerprint;
    await user.save();

    res.json({
      success: true,
      message: 'Device verified successfully'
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