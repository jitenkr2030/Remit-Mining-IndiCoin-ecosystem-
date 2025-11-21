const { query, getClient } = require('../config/database');
const { 
  logTransaction, 
  logError, 
  logger 
} = require('../utils/logger');

// Get all wallets for user
const getWallets = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await query(`
      SELECT 
        id, wallet_type, currency, balance, reserved_balance, pending_balance,
        indicoin_address, upi_id, vpa, auto_split_enabled, auto_split_config,
        is_active, is_frozen, freeze_reason, created_at, updated_at
      FROM wallets 
      WHERE user_id = $1 AND is_active = true
      ORDER BY 
        CASE wallet_type
          WHEN 'indicoin' THEN 1
          WHEN 'inr' THEN 2
          WHEN 'savings' THEN 3
          WHEN 'insurance' THEN 4
          WHEN 'investment' THEN 5
        END
    `, [userId]);

    res.json({
      success: true,
      data: {
        wallets: result.rows
      }
    });

  } catch (error) {
    logError(error, { context: 'getWallets', userId: req.userId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallets',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get specific wallet details
const getWalletDetails = async (req, res) => {
  try {
    const userId = req.userId;
    const { walletId } = req.params;

    const result = await query(`
      SELECT 
        id, wallet_type, currency, balance, reserved_balance, pending_balance,
        indicoin_address, upi_id, vpa, auto_split_enabled, auto_split_config,
        is_active, is_frozen, freeze_reason, created_at, updated_at
      FROM wallets 
      WHERE id = $1 AND user_id = $2 AND is_active = true
    `, [walletId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    const wallet = result.rows[0];

    // Get recent transactions for this wallet
    const transactionsResult = await query(`
      SELECT 
        id, transaction_type, subtype, amount, currency, status, 
        created_at, description, payment_method
      FROM transactions 
      WHERE (sender_wallet_id = $1 OR recipient_wallet_id = $1) 
      ORDER BY created_at DESC 
      LIMIT 10
    `, [walletId]);

    res.json({
      success: true,
      data: {
        wallet,
        recent_transactions: transactionsResult.rows
      }
    });

  } catch (error) {
    logError(error, { context: 'getWalletDetails', userId: req.userId, walletId: req.params.walletId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallet details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Create new wallet
const createWallet = async (req, res) => {
  try {
    const userId = req.userId;
    const { wallet_type, currency = 'INR' } = req.body;

    // Check if wallet type is valid
    const validWalletTypes = ['indicoin', 'inr', 'savings', 'insurance', 'investment'];
    if (!validWalletTypes.includes(wallet_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid wallet type'
      });
    }

    // Check if user already has this wallet type
    const existingWallet = await query(
      'SELECT id FROM wallets WHERE user_id = $1 AND wallet_type = $2 AND is_active = true',
      [userId, wallet_type]
    );

    if (existingWallet.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Wallet of this type already exists'
      });
    }

    const result = await query(`
      INSERT INTO wallets (user_id, wallet_type, currency)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [userId, wallet_type, currency]);

    logger.info('New wallet created', { userId, walletId: result.rows[0].id, walletType: wallet_type });

    res.status(201).json({
      success: true,
      message: 'Wallet created successfully',
      data: {
        wallet: result.rows[0]
      }
    });

  } catch (error) {
    logError(error, { context: 'createWallet', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to create wallet',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Transfer funds between wallets
const transferFunds = async (req, res) => {
  const client = await getClient();
  
  try {
    const userId = req.userId;
    const { 
      sender_wallet_id, 
      recipient_identifier, 
      amount, 
      currency = 'INR', 
      payment_method, 
      description,
      save_beneficiary,
      beneficiary_name 
    } = req.body;

    await client.query('BEGIN');

    // Validate sender wallet
    const senderWalletResult = await client.query(
      'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND is_active = true AND is_frozen = false',
      [sender_wallet_id, userId]
    );

    if (senderWalletResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Sender wallet not found or frozen'
      });
    }

    const senderWallet = senderWalletResult.rows[0];

    // Check sufficient balance
    const availableBalance = parseFloat(senderWallet.balance) - parseFloat(senderWallet.reserved_balance);
    if (availableBalance < amount) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Find recipient wallet (own wallet transfer or other user's wallet)
    let recipientWalletId = null;
    let recipientUserId = null;

    // Check if it's a transfer to own wallet
    if (recipient_identifier === sender_wallet_id) {
      // Self transfer - just update the amount in same wallet
      recipientWalletId = sender_wallet_id;
    } else {
      // Check if identifier is a wallet ID
      const recipientWalletResult = await client.query(
        'SELECT * FROM wallets WHERE id = $1 AND is_active = true',
        [recipient_identifier]
      );

      if (recipientWalletResult.rows.length > 0) {
        recipientWalletId = recipient_identifier;
        recipientUserId = recipientWalletResult.rows[0].user_id;
      } else {
        // Check if identifier is user ID
        const recipientUserResult = await client.query(
          'SELECT id FROM users WHERE id = $1 AND is_active = true',
          [recipient_identifier]
        );

        if (recipientUserResult.rows.length > 0) {
          recipientUserId = recipient_identifier;
          
          // Get recipient's INR wallet (default)
          const recipientWalletResult = await client.query(
            'SELECT id FROM wallets WHERE user_id = $1 AND wallet_type = $2 AND is_active = true',
            [recipientUserId, 'inr']
          );

          if (recipientWalletResult.rows.length > 0) {
            recipientWalletId = recipientWalletResult.rows[0].id;
          } else {
            await client.query('ROLLBACK');
            return res.status(404).json({
              success: false,
              message: 'Recipient not found'
            });
          }
        } else {
          await client.query('ROLLBACK');
          return res.status(404).json({
            success: false,
            message: 'Recipient not found'
          });
        }
      }
    }

    // Calculate fees (simplified)
    let fees = 0;
    if (payment_method === 'upi') {
      fees = amount * 0.01; // 1% fee for UPI
    } else if (payment_method === 'imps') {
      fees = amount * 0.005; // 0.5% fee for IMPS
    }

    const totalAmount = amount + fees;

    // Check if sender has enough for total amount
    if (availableBalance < totalAmount) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance for transfer including fees'
      });
    }

    // Reserve the amount
    await client.query(
      'UPDATE wallets SET reserved_balance = reserved_balance + $1 WHERE id = $2',
      [totalAmount, sender_wallet_id]
    );

    // Create transaction record
    const transactionResult = await client.query(`
      INSERT INTO transactions (
        user_id, sender_wallet_id, recipient_wallet_id, amount, currency,
        fees, total_amount, transaction_type, subtype, payment_method,
        description, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id, transaction_hash
    `, [
      userId, sender_wallet_id, recipientWalletId, amount, currency,
      fees, totalAmount, 'transfer', 'internal', payment_method,
      description, 'pending'
    ]);

    const transaction = transactionResult.rows[0];

    // Generate transaction hash
    const txHash = `${Date.now()}_${transaction.id}`;
    await client.query(
      'UPDATE transactions SET transaction_hash = $1 WHERE id = $2',
      [txHash, transaction.id]
    );

    // Update wallet balances
    await client.query(
      'UPDATE wallets SET balance = balance - $1, reserved_balance = reserved_balance - $2 WHERE id = $3',
      [totalAmount, totalAmount, sender_wallet_id]
    );

    // Add to recipient wallet if it's not a self-transfer
    if (recipientWalletId !== sender_wallet_id) {
      await client.query(
        'UPDATE wallets SET balance = balance + $1 WHERE id = $2',
        [amount, recipientWalletId]
      );
    } else {
      // Self-transfer, no balance change needed since we're only updating the reserved amount
      await client.query(
        'UPDATE wallets SET reserved_balance = reserved_balance - $1 WHERE id = $2',
        [totalAmount, sender_wallet_id]
      );
    }

    // Update transaction status to completed
    await client.query(
      'UPDATE transactions SET status = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['completed', transaction.id]
    );

    await client.query('COMMIT');

    logTransaction('wallet_transfer', transaction.id, userId, {
      from_wallet: sender_wallet_id,
      to_wallet: recipientWalletId,
      amount,
      fees,
      payment_method
    });

    // Emit real-time update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${userId}`).emit('transaction_update', {
        transaction_id: transaction.id,
        type: 'transfer_completed',
        amount,
        status: 'completed'
      });
      
      if (recipientUserId) {
        io.to(`user_${recipientUserId}`).emit('transaction_update', {
          transaction_id: transaction.id,
          type: 'funds_received',
          amount,
          status: 'completed'
        });
      }
    }

    res.json({
      success: true,
      message: 'Transfer completed successfully',
      data: {
        transaction_id: transaction.id,
        transaction_hash: txHash,
        amount,
        fees,
        total_amount: totalAmount,
        status: 'completed',
        completed_at: new Date().toISOString()
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    logError(error, { context: 'transferFunds', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Transfer failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    client.release();
  }
};

// Get wallet balance
const getWalletBalance = async (req, res) => {
  try {
    const userId = req.userId;
    const { walletId } = req.params;

    const result = await query(`
      SELECT 
        balance, reserved_balance, pending_balance, currency,
        is_frozen, freeze_reason
      FROM wallets 
      WHERE id = $1 AND user_id = $2 AND is_active = true
    `, [walletId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    const wallet = result.rows[0];
    const availableBalance = parseFloat(wallet.balance) - parseFloat(wallet.reserved_balance);

    res.json({
      success: true,
      data: {
        wallet_id: walletId,
        balance: parseFloat(wallet.balance),
        reserved_balance: parseFloat(wallet.reserved_balance),
        pending_balance: parseFloat(wallet.pending_balance),
        available_balance: availableBalance,
        currency: wallet.currency,
        is_frozen: wallet.is_frozen,
        freeze_reason: wallet.freeze_reason
      }
    });

  } catch (error) {
    logError(error, { context: 'getWalletBalance', userId: req.userId, walletId: req.params.walletId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wallet balance',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update auto-split configuration
const updateAutoSplit = async (req, res) => {
  try {
    const userId = req.userId;
    const { walletId } = req.params;
    const { auto_split_enabled, auto_split_config } = req.body;

    // Validate split percentages if provided
    if (auto_split_config) {
      const totalPercentage = Object.values(auto_split_config).reduce((sum, val) => sum + parseFloat(val), 0);
      if (totalPercentage !== 100) {
        return res.status(400).json({
          success: false,
          message: 'Auto-split percentages must total 100%'
        });
      }
    }

    const result = await query(`
      UPDATE wallets 
      SET auto_split_enabled = $1, auto_split_config = $2
      WHERE id = $3 AND user_id = $4 AND is_active = true
      RETURNING auto_split_enabled, auto_split_config
    `, [
      auto_split_enabled,
      auto_split_config ? JSON.stringify(auto_split_config) : null,
      walletId,
      userId
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    logger.info('Auto-split configuration updated', { userId, walletId, enabled: auto_split_enabled });

    res.json({
      success: true,
      message: 'Auto-split configuration updated successfully',
      data: {
        auto_split_enabled: result.rows[0].auto_split_enabled,
        auto_split_config: result.rows[0].auto_split_config
      }
    });

  } catch (error) {
    logError(error, { context: 'updateAutoSplit', userId: req.userId, walletId: req.params.walletId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to update auto-split configuration',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Freeze/Unfreeze wallet
const toggleWalletFreeze = async (req, res) => {
  try {
    const userId = req.userId;
    const { walletId } = req.params;
    const { freeze, reason } = req.body;

    const result = await query(`
      UPDATE wallets 
      SET is_frozen = $1, freeze_reason = $2
      WHERE id = $3 AND user_id = $4 AND is_active = true
      RETURNING is_frozen, freeze_reason
    `, [freeze, reason, walletId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      });
    }

    logger.info('Wallet freeze status changed', { userId, walletId, frozen: freeze, reason });

    res.json({
      success: true,
      message: `Wallet ${freeze ? 'frozen' : 'unfrozen'} successfully`,
      data: {
        is_frozen: result.rows[0].is_frozen,
        freeze_reason: result.rows[0].freeze_reason
      }
    });

  } catch (error) {
    logError(error, { context: 'toggleWalletFreeze', userId: req.userId, walletId: req.params.walletId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to update wallet freeze status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getWallets,
  getWalletDetails,
  createWallet,
  transferFunds,
  getWalletBalance,
  updateAutoSplit,
  toggleWalletFreeze
};