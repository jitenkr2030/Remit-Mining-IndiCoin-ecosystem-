const { logError } = require('../utils/logger');

// Bill Controller Placeholder
const billController = {
  getBillCategories: async (req, res) => {
    try {
      const { query } = require('../config/database');
      
      const result = await query(`
        SELECT * FROM bill_categories WHERE is_active = true ORDER BY sort_order
      `);

      res.json({
        success: true,
        data: { categories: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getBillCategories' });
      res.status(500).json({ success: false, message: 'Failed to fetch categories' });
    }
  },

  getBillProviders: async (req, res) => {
    try {
      const { query } = require('../config/database');
      const { categoryId } = req.params;
      
      const result = await query(`
        SELECT bp.*, bc.category_name 
        FROM bill_providers bp
        JOIN bill_categories bc ON bp.category_id = bc.id
        WHERE bp.category_id = $1 AND bp.is_active = true
      `, [categoryId]);

      res.json({
        success: true,
        data: { providers: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getBillProviders', categoryId: req.params.categoryId });
      res.status(500).json({ success: false, message: 'Failed to fetch providers' });
    }
  },

  payBill: async (req, res) => {
    try {
      const userId = req.userId;
      const { provider_id, category_id, customer_number, bill_amount, convenience_fee = 0, payment_method = 'wallet' } = req.body;

      // Validate user has sufficient balance
      const { query } = require('../config/database');
      const walletResult = await query(`
        SELECT balance, reserved_balance FROM wallets 
        WHERE user_id = $1 AND wallet_type = 'inr' AND is_active = true
      `, [userId]);

      if (walletResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'INR wallet not found'
        });
      }

      const wallet = walletResult.rows[0];
      const totalAmount = bill_amount + convenience_fee;
      const availableBalance = parseFloat(wallet.balance) - parseFloat(wallet.reserved_balance);

      if (availableBalance < totalAmount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance'
        });
      }

      // Create bill payment record
      const result = await query(`
        INSERT INTO bill_payments (
          user_id, provider_id, category_id, customer_number, bill_amount, 
          convenience_fee, total_amount, payment_method, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [userId, provider_id, category_id, customer_number, bill_amount, convenience_fee, totalAmount, payment_method, 'pending']);

      // Update wallet balance
      await query(`
        UPDATE wallets 
        SET balance = balance - $1 
        WHERE user_id = $2 AND wallet_type = 'inr'
      `, [totalAmount, userId]);

      res.status(201).json({
        success: true,
        message: 'Bill payment initiated successfully',
        data: { payment: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'payBill', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to process bill payment' });
    }
  },

  setupAutopay: async (req, res) => {
    try {
      const userId = req.userId;
      res.status(201).json({
        success: true,
        message: 'Autopay setup successfully',
        data: { autopay_id: 'auto_123' }
      });
    } catch (error) {
      logError(error, { context: 'setupAutopay', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to setup autopay' });
    }
  },

  getBillHistory: async (req, res) => {
    try {
      const userId = req.userId;
      const { query } = require('../config/database');
      
      const result = await query(`
        SELECT bp.*, bc.category_name, bp2.provider_name
        FROM bill_payments bp
        JOIN bill_categories bc ON bp.category_id = bc.id
        JOIN bill_providers bp2 ON bp.provider_id = bp2.id
        WHERE bp.user_id = $1
        ORDER BY bp.created_at DESC
        LIMIT 50
      `, [userId]);

      res.json({
        success: true,
        data: { payments: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getBillHistory', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to fetch payment history' });
    }
  },

  getAutopayHistory: async (req, res) => {
    res.json({ success: true, data: { autopay_payments: [] } });
  },

  cancelAutopay: async (req, res) => {
    try {
      res.json({ success: true, message: 'Autopay cancelled successfully' });
    } catch (error) {
      logError(error, { context: 'cancelAutopay', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to cancel autopay' });
    }
  },

  validateBill: async (req, res) => {
    try {
      const { providerId } = req.params;
      const { customer_number } = req.body;

      // In production, this would validate with the actual bill provider
      res.json({
        success: true,
        data: {
          valid: true,
          customer_name: 'John Doe',
          bill_amount: 500,
          due_date: new Date().toISOString().split('T')[0]
        }
      });
    } catch (error) {
      logError(error, { context: 'validateBill', providerId: req.params.providerId });
      res.status(500).json({ success: false, message: 'Failed to validate bill' });
    }
  }
};

module.exports = billController;