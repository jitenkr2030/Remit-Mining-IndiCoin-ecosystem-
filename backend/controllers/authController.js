const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { query, getClient } = require('../config/database');
const { generateToken, generateRefreshToken } = require('../middleware/auth');
const { 
  logAuthEvent, 
  logKYCEvent, 
  logSecurityEvent,
  logError 
} = require('../utils/logger');

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via SMS
const sendOTP = async (phone, otp) => {
  try {
    // In production, integrate with Twilio or similar service
    console.log(`OTP for ${phone}: ${otp}`);
    return { success: true, message: 'OTP sent successfully' };
  } catch (error) {
    logError(error, { context: 'sendOTP', phone });
    throw new Error('Failed to send OTP');
  }
};

// Send verification email
const sendVerificationEmail = async (email, token) => {
  try {
    // In production, integrate with email service
    console.log(`Verification email sent to ${email} with token: ${token}`);
    return { success: true, message: 'Verification email sent' };
  } catch (error) {
    logError(error, { context: 'sendVerificationEmail', email });
    throw new Error('Failed to send verification email');
  }
};

// User Registration
const register = async (req, res) => {
  const client = await getClient();
  
  try {
    const { email, phone, password, first_name, last_name, role, user_type, country_code, preferred_language } = req.body;

    await client.query('BEGIN');

    // Check if user already exists
    const existingUser = await client.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [email, phone]
    );

    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone already exists'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Generate verification token
    const verification_token = crypto.randomBytes(32).toString('hex');
    const verification_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Insert user
    const userResult = await client.query(
      `INSERT INTO users (
        email, phone, password_hash, first_name, last_name, role, user_type,
        country_code, preferred_language, verification_token, verification_expires
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
      RETURNING id, email, phone, first_name, last_name, role, user_type`,
      [email, phone, password_hash, first_name, last_name, role, user_type, country_code, preferred_language, verification_token, verification_expires]
    );

    const user = userResult.rows[0];

    // Create default wallets for the user
    const walletTypes = ['indicoin', 'inr', 'savings', 'insurance', 'investment'];
    for (const walletType of walletTypes) {
      await client.query(
        'INSERT INTO wallets (user_id, wallet_type) VALUES ($1, $2)',
        [user.id, walletType]
      );
    }

    // Create user rewards record
    await client.query(
      'INSERT INTO user_rewards (user_id) VALUES ($1)',
      [user.id]
    );

    // Generate OTP and send SMS
    const otp = generateOTP();
    await sendOTP(phone, otp);

    // Store OTP for verification (in production, use Redis)
    await client.query(
      'INSERT INTO otp_verifications (phone, otp, expires_at) VALUES ($1, $2, $3)',
      [phone, otp, new Date(Date.now() + 5 * 60 * 1000)] // 5 minutes
    );

    await client.query('COMMIT');

    logAuthEvent('user_registered', user.id, { email, phone, role });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          user_type: user.user_type,
          verification_required: true
        },
        otp_sent: true
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    logError(error, { context: 'register', body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    client.release();
  }
};

// User Login
const login = async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    // Build query based on login method
    const queryParams = [];
    let queryText = 'SELECT * FROM users WHERE ';
    
    if (email) {
      queryText += 'email = $1';
      queryParams.push(email);
    } else if (phone) {
      queryText += 'phone = $1';
      queryParams.push(phone);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Email or phone number required'
      });
    }

    const result = await query(queryText, queryParams);

    if (result.rows.length === 0) {
      logAuthEvent('login_failed_invalid_credentials', null, { email, phone, reason: 'user_not_found' });
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const user = result.rows[0];

    // Check if account is locked
    if (user.account_locked_until && new Date() < user.account_locked_until) {
      logSecurityEvent('login_attempt_blocked_account_locked', { userId: user.id, email, phone });
      return res.status(423).json({
        success: false,
        message: 'Account is temporarily locked due to multiple failed login attempts',
        locked_until: user.account_locked_until
      });
    }

    // Check if account is active
    if (!user.is_active) {
      logSecurityEvent('login_attempt_inactive_account', { userId: user.id, email, phone });
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      // Increment failed login attempts
      const failedAttempts = user.failed_login_attempts + 1;
      const lockAccount = failedAttempts >= 5;
      const lockUntil = lockAccount ? new Date(Date.now() + 30 * 60 * 1000) : null; // 30 minutes

      await query(
        'UPDATE users SET failed_login_attempts = $1, account_locked_until = $2 WHERE id = $3',
        [failedAttempts, lockUntil, user.id]
      );

      logAuthEvent('login_failed_invalid_password', user.id, { failedAttempts, accountLocked: lockAccount });

      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        ...(lockAccount && { locked_until: lockUntil })
      });
    }

    // Successful login - reset failed attempts
    await query(
      'UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL, last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // Generate tokens
    const accessToken = generateToken(user.id, { role: user.role });
    const refreshToken = generateRefreshToken(user.id);

    logAuthEvent('login_success', user.id, { email: user.email, phone: user.phone });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          user_type: user.user_type,
          kyc_status: user.kyc_status,
          last_login: user.last_login
        },
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: process.env.JWT_EXPIRE || '7d'
        }
      }
    });

  } catch (error) {
    logError(error, { context: 'login', body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Send OTP for verification
const sendOTPVerification = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Generate and send OTP
    const otp = generateOTP();
    await sendOTP(phone, otp);

    // Store OTP (in production, use Redis with expiry)
    await query(
      'INSERT INTO otp_verifications (phone, otp, expires_at) VALUES ($1, $2, $3) ON CONFLICT (phone) DO UPDATE SET otp = $2, expires_at = $3',
      [phone, otp, new Date(Date.now() + 5 * 60 * 1000)]
    );

    logAuthEvent('otp_sent', null, { phone });

    res.json({
      success: true,
      message: 'OTP sent successfully',
      otp_expires_in: 300 // 5 minutes
    });

  } catch (error) {
    logError(error, { context: 'sendOTPVerification', body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Verify OTP
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required'
      });
    }

    // Verify OTP
    const otpResult = await query(
      'SELECT * FROM otp_verifications WHERE phone = $1 AND otp = $2 AND expires_at > CURRENT_TIMESTAMP',
      [phone, otp]
    );

    if (otpResult.rows.length === 0) {
      logAuthEvent('otp_verification_failed', null, { phone, reason: 'invalid_or_expired' });
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Mark OTP as used
    await query(
      'UPDATE otp_verifications SET used = true, used_at = CURRENT_TIMESTAMP WHERE phone = $1 AND otp = $2',
      [phone, otp]
    );

    // Update user phone verification
    await query(
      'UPDATE users SET is_verified = true, verification_token = NULL, verification_expires = NULL WHERE phone = $1',
      [phone]
    );

    logAuthEvent('otp_verification_success', null, { phone });

    res.json({
      success: true,
      message: 'Phone number verified successfully'
    });

  } catch (error) {
    logError(error, { context: 'verifyOTP', body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'OTP verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Refresh Token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    // Verify refresh token
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Get user
    const userResult = await query(
      'SELECT id, email, role, is_active FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0 || !userResult.rows[0].is_active) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    const user = userResult.rows[0];

    // Generate new access token
    const accessToken = generateToken(user.id, { role: user.role });

    logAuthEvent('token_refreshed', user.id);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken,
        expiresIn: process.env.JWT_EXPIRE || '7d'
      }
    });

  } catch (error) {
    logError(error, { context: 'refreshToken', body: req.body });
    
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
};

// Update KYC Information
const updateKYC = async (req, res) => {
  try {
    const userId = req.userId;
    const { aadhaar_number, pan_number } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (aadhaar_number) {
      updates.push(`aadhaar_number = $${paramCount++}`);
      values.push(aadhaar_number);
    }

    if (pan_number) {
      updates.push(`pan_number = $${paramCount++}`);
      values.push(pan_number);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No KYC data provided'
      });
    }

    values.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')}, kyc_status = 'pending' WHERE id = $${paramCount} RETURNING id, aadhaar_number, pan_number, kyc_status`,
      values
    );

    logKYCEvent('kyc_updated', userId, 'aadhaar_pan', { aadhaar_provided: !!aadhaar_number, pan_provided: !!pan_number });

    res.json({
      success: true,
      message: 'KYC information updated successfully',
      data: {
        user: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'updateKYC', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'KYC update failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const userId = req.userId;

    // In production, implement token blacklisting
    logAuthEvent('logout', userId);

    res.json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    logError(error, { context: 'logout', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  register,
  login,
  sendOTPVerification,
  verifyOTP,
  refreshToken,
  updateKYC,
  logout,
  generateOTP,
  sendOTP,
  sendVerificationEmail
};