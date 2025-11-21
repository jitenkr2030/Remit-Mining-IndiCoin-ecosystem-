const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { 
  logAuthEvent, 
  logError,
  logger 
} = require('../utils/logger');

// Get User Profile
const getProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await query(`
      SELECT 
        id, email, phone, first_name, last_name, date_of_birth, gender,
        role, user_type, country_code, preferred_language, kyc_status,
        kyc_level, aadhaar_verified, pan_verified, biometric_enabled,
        two_factor_enabled, profile_picture_url, address, emergency_contact,
        notification_preferences, is_active, is_verified, last_login,
        created_at
      FROM users 
      WHERE id = $1
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = result.rows[0];

    // Get user wallets
    const walletsResult = await query(`
      SELECT 
        id, wallet_type, currency, balance, reserved_balance, pending_balance,
        indicoin_address, upi_id, vpa, auto_split_enabled, auto_split_config,
        is_active, is_frozen, created_at
      FROM wallets 
      WHERE user_id = $1 AND is_active = true
      ORDER BY wallet_type
    `, [userId]);

    // Get user rewards
    const rewardsResult = await query(`
      SELECT 
        total_points, lifetime_points, points_redeemed, current_level,
        level_progress, level_name, badges, achievements, transaction_streak,
        savings_streak, investment_streak, regional_rank, national_rank
      FROM user_rewards 
      WHERE user_id = $1
    `, [userId]);

    res.json({
      success: true,
      data: {
        user: {
          ...user,
          // Don't expose sensitive data
          password_hash: undefined,
          verification_token: undefined
        },
        wallets: walletsResult.rows,
        rewards: rewardsResult.rows[0] || null
      }
    });

  } catch (error) {
    logError(error, { context: 'getProfile', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update User Profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { 
      first_name, last_name, date_of_birth, gender, preferred_language,
      address, emergency_contact, notification_preferences
    } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (first_name) {
      updates.push(`first_name = $${paramCount++}`);
      values.push(first_name);
    }

    if (last_name) {
      updates.push(`last_name = $${paramCount++}`);
      values.push(last_name);
    }

    if (date_of_birth) {
      updates.push(`date_of_birth = $${paramCount++}`);
      values.push(date_of_birth);
    }

    if (gender) {
      updates.push(`gender = $${paramCount++}`);
      values.push(gender);
    }

    if (preferred_language) {
      updates.push(`preferred_language = $${paramCount++}`);
      values.push(preferred_language);
    }

    if (address) {
      updates.push(`address = $${paramCount++}`);
      values.push(JSON.stringify(address));
    }

    if (emergency_contact) {
      updates.push(`emergency_contact = $${paramCount++}`);
      values.push(JSON.stringify(emergency_contact));
    }

    if (notification_preferences) {
      updates.push(`notification_preferences = $${paramCount++}`);
      values.push(JSON.stringify(notification_preferences));
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    logAuthEvent('profile_updated', userId, { updated_fields: Object.keys(req.body) });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'updateProfile', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Profile update failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    // Get current password hash
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const passwordMatch = await bcrypt.compare(current_password, userResult.rows[0].password_hash);

    if (!passwordMatch) {
      logAuthEvent('password_change_failed_invalid_current', userId);
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Validate new password
    if (new_password.length < 8 || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(new_password)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long and contain uppercase, lowercase, number, and special character'
      });
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const new_password_hash = await bcrypt.hash(new_password, saltRounds);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [new_password_hash, userId]
    );

    logAuthEvent('password_changed', userId);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    logError(error, { context: 'changePassword', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Password change failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Set/Update PIN
const updatePIN = async (req, res) => {
  try {
    const userId = req.userId;
    const { pin } = req.body;

    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return res.status(400).json({
        success: false,
        message: 'PIN must be 4 digits'
      });
    }

    // Hash PIN
    const pin_hash = await bcrypt.hash(pin, 10);

    await query(
      'UPDATE users SET pin_hash = $1 WHERE id = $2',
      [pin_hash, userId]
    );

    logAuthEvent('pin_updated', userId);

    res.json({
      success: true,
      message: 'PIN updated successfully'
    });

  } catch (error) {
    logError(error, { context: 'updatePIN', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'PIN update failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Verify PIN
const verifyPIN = async (req, res) => {
  try {
    const userId = req.userId;
    const { pin } = req.body;

    if (!pin) {
      return res.status(400).json({
        success: false,
        message: 'PIN is required'
      });
    }

    // Get user PIN hash
    const userResult = await query(
      'SELECT pin_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0 || !userResult.rows[0].pin_hash) {
      return res.status(400).json({
        success: false,
        message: 'PIN not set'
      });
    }

    // Verify PIN
    const pinMatch = await bcrypt.compare(pin, userResult.rows[0].pin_hash);

    if (!pinMatch) {
      logAuthEvent('pin_verification_failed', userId);
      return res.status(400).json({
        success: false,
        message: 'Invalid PIN'
      });
    }

    logAuthEvent('pin_verification_success', userId);

    res.json({
      success: true,
      message: 'PIN verified successfully'
    });

  } catch (error) {
    logError(error, { context: 'verifyPIN', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'PIN verification failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get Beneficiaries
const getBeneficiaries = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await query(`
      SELECT 
        id, name, phone, email, bank_details, address, relationship,
        is_verified, verification_documents, created_at
      FROM beneficiaries 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `, [userId]);

    res.json({
      success: true,
      data: {
        beneficiaries: result.rows
      }
    });

  } catch (error) {
    logError(error, { context: 'getBeneficiaries', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch beneficiaries',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Add Beneficiary
const addBeneficiary = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, phone, email, bank_details, address, relationship } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone are required'
      });
    }

    const result = await query(`
      INSERT INTO beneficiaries (
        user_id, name, phone, email, bank_details, address, relationship
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      userId, name, phone, email, 
      bank_details ? JSON.stringify(bank_details) : null,
      address ? JSON.stringify(address) : null,
      relationship
    ]);

    logger.info('Beneficiary added', { userId, beneficiaryId: result.rows[0].id });

    res.status(201).json({
      success: true,
      message: 'Beneficiary added successfully',
      data: {
        beneficiary: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'addBeneficiary', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to add beneficiary',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete Beneficiary
const deleteBeneficiary = async (req, res) => {
  try {
    const userId = req.userId;
    const { beneficiaryId } = req.params;

    const result = await query(
      'DELETE FROM beneficiaries WHERE id = $1 AND user_id = $2',
      [beneficiaryId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    logger.info('Beneficiary deleted', { userId, beneficiaryId });

    res.json({
      success: true,
      message: 'Beneficiary deleted successfully'
    });

  } catch (error) {
    logError(error, { context: 'deleteBeneficiary', userId: req.userId, beneficiaryId: req.params.beneficiaryId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete beneficiary',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get User Dashboard Data
const getDashboard = async (req, res) => {
  try {
    const userId = req.userId;

    // Get wallet balances
    const walletsResult = await query(`
      SELECT wallet_type, balance, reserved_balance, pending_balance, currency
      FROM wallets 
      WHERE user_id = $1 AND is_active = true
      ORDER BY wallet_type
    `, [userId]);

    // Get recent transactions
    const transactionsResult = await query(`
      SELECT 
        id, transaction_type, subtype, amount, currency, status, 
        created_at, description
      FROM transactions 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 5
    `, [userId]);

    // Get investment summary
    const investmentsResult = await query(`
      SELECT 
        portfolio_type, COUNT(*) as portfolio_count, 
        SUM(total_invested) as total_invested, SUM(current_value) as current_value
      FROM investment_portfolios 
      WHERE user_id = $1 AND is_active = true
      GROUP BY portfolio_type
    `, [userId]);

    // Get insurance summary
    const insuranceResult = await query(`
      SELECT 
        policy_type, COUNT(*) as policy_count, 
        SUM(coverage_amount) as total_coverage, SUM(premium_amount) as monthly_premium
      FROM insurance_policies 
      WHERE user_id = $1 AND status = 'active'
      GROUP BY policy_type
    `, [userId]);

    // Get user rewards
    const rewardsResult = await query(`
      SELECT total_points, current_level, level_name, badges, achievements
      FROM user_rewards 
      WHERE user_id = $1
    `, [userId]);

    // Get recent notifications
    const notificationsResult = await query(`
      SELECT id, title, message, type, is_read, created_at
      FROM notifications 
      WHERE user_id = $1 AND is_read = false
      ORDER BY created_at DESC 
      LIMIT 5
    `, [userId]);

    res.json({
      success: true,
      data: {
        wallets: walletsResult.rows,
        recent_transactions: transactionsResult.rows,
        investments: investmentsResult.rows,
        insurance: insuranceResult.rows,
        rewards: rewardsResult.rows[0] || null,
        notifications: notificationsResult.rows,
        dashboard_summary: {
          total_balance: walletsResult.rows.reduce((sum, wallet) => sum + parseFloat(wallet.balance || 0), 0),
          total_invested: investmentsResult.rows.reduce((sum, inv) => sum + parseFloat(inv.total_invested || 0), 0),
          total_coverage: insuranceResult.rows.reduce((sum, ins) => sum + parseFloat(ins.total_coverage || 0), 0),
          unread_notifications: notificationsResult.rows.length
        }
      }
    });

  } catch (error) {
    logError(error, { context: 'getDashboard', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get User Settings
const getSettings = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await query(`
      SELECT 
        preferred_language, notification_preferences, 
        biometric_enabled, two_factor_enabled, kyc_status
      FROM users 
      WHERE id = $1
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        settings: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'getSettings', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update User Settings
const updateSettings = async (req, res) => {
  try {
    const userId = req.userId;
    const { preferred_language, notification_preferences, biometric_enabled, two_factor_enabled } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (preferred_language) {
      updates.push(`preferred_language = $${paramCount++}`);
      values.push(preferred_language);
    }

    if (notification_preferences) {
      updates.push(`notification_preferences = $${paramCount++}`);
      values.push(JSON.stringify(notification_preferences));
    }

    if (biometric_enabled !== undefined) {
      updates.push(`biometric_enabled = $${paramCount++}`);
      values.push(biometric_enabled);
    }

    if (two_factor_enabled !== undefined) {
      updates.push(`two_factor_enabled = $${paramCount++}`);
      values.push(two_factor_enabled);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No settings to update'
      });
    }

    values.push(userId);

    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING preferred_language, notification_preferences, biometric_enabled, two_factor_enabled`,
      values
    );

    logAuthEvent('settings_updated', userId, { updated_settings: Object.keys(req.body) });

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: {
        settings: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'updateSettings', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Settings update failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  updatePIN,
  verifyPIN,
  getBeneficiaries,
  addBeneficiary,
  deleteBeneficiary,
  getDashboard,
  getSettings,
  updateSettings
};