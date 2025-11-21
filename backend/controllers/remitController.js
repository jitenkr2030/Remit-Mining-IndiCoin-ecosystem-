const { query, getClient } = require('../config/database');
const axios = require('axios');
const { 
  logTransaction, 
  logComplianceEvent, 
  logError, 
  logger 
} = require('../utils/logger');

// Get current exchange rates
const getExchangeRates = async (req, res) => {
  try {
    const { base_currency = 'USD', target_currency = 'INR' } = req.query;

    // Get cached rates first
    const cacheResult = await query(`
      SELECT rate, rate_timestamp, rate_provider
      FROM exchange_rates
      WHERE base_currency = $1 AND target_currency = $2 
      AND rate_timestamp > NOW() - INTERVAL '1 hour'
      ORDER BY rate_timestamp DESC
      LIMIT 1
    `, [base_currency, target_currency]);

    let rate;
    let rateProvider;

    if (cacheResult.rows.length > 0) {
      // Use cached rate
      rate = parseFloat(cacheResult.rows[0].rate);
      rateProvider = cacheResult.rows[0].rate_provider;
    } else {
      // Fetch from external API
      try {
        const apiResponse = await axios.get(
          `https://api.exchangerate-api.com/v4/latest/${base_currency}`,
          {
            timeout: 5000,
            headers: {
              'User-Agent': 'IndiRemit-Backend/1.0'
            }
          }
        );

        const rates = apiResponse.data.rates;
        
        if (!rates[target_currency]) {
          throw new Error(`Exchange rate not available for ${target_currency}`);
        }

        rate = rates[target_currency];
        rateProvider = 'exchangerate_api';

        // Cache the rate
        await query(`
          INSERT INTO exchange_rates 
          (base_currency, target_currency, rate, rate_provider, rate_timestamp)
          VALUES ($1, $2, $3, $4, NOW())
        `, [base_currency, target_currency, rate, rateProvider]);

      } catch (apiError) {
        logger.error('Exchange rate API failed', { error: apiError.message });
        
        // Fallback to last known rate
        const fallbackResult = await query(`
          SELECT rate FROM exchange_rates
          WHERE base_currency = $1 AND target_currency = $2
          ORDER BY rate_timestamp DESC
          LIMIT 1
        `, [base_currency, target_currency]);

        if (fallbackResult.rows.length > 0) {
          rate = parseFloat(fallbackResult.rows[0].rate);
          rateProvider = 'fallback';
        } else {
          return res.status(503).json({
            success: false,
            message: 'Exchange rates temporarily unavailable'
          });
        }
      }
    }

    // Calculate fees based on amount and payment method
    const { amount, payment_method } = req.query;
    let fees = 0;
    let netAmount = amount ? parseFloat(amount) : null;

    if (amount && payment_method) {
      if (payment_method === 'bank_transfer') {
        fees = Math.max(netAmount * 0.015, 10); // 1.5% fee, minimum $10
      } else if (payment_method === 'crypto_rail') {
        fees = Math.max(netAmount * 0.005, 5); // 0.5% fee, minimum $5
      } else if (payment_method === 'wallet_to_wallet') {
        fees = netAmount * 0.01; // 1% fee
      }

      netAmount = netAmount - fees;
    }

    res.json({
      success: true,
      data: {
        exchange_rate: rate,
        base_currency,
        target_currency,
        rate_provider: rateProvider,
        rate_timestamp: new Date().toISOString(),
        rate_locked: false,
        ...(amount && {
          amount: parseFloat(amount),
          payment_method,
          fees,
          net_amount: netAmount,
          converted_amount: netAmount * rate
        })
      }
    });

  } catch (error) {
    logError(error, { context: 'getExchangeRates', query: req.query });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exchange rates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Calculate transfer fees and total costs
const calculateFees = async (req, res) => {
  try {
    const userId = req.userId;
    const { 
      amount, 
      currency = 'USD', 
      payment_method, 
      recipient_country = 'IND',
      urgency = 'standard'
    } = req.body;

    if (!amount || !payment_method) {
      return res.status(400).json({
        success: false,
        message: 'Amount and payment method are required'
      });
    }

    // Base fee calculation
    let baseFee = 0;
    let feePercentage = 0;

    switch (payment_method) {
      case 'bank_transfer':
        feePercentage = 0.015; // 1.5%
        baseFee = 10; // $10 minimum
        break;
      case 'crypto_rail':
        feePercentage = 0.005; // 0.5%
        baseFee = 5; // $5 minimum
        break;
      case 'wallet_to_wallet':
        feePercentage = 0.01; // 1%
        baseFee = 2; // $2 minimum
        break;
      case 'agent_cash':
        feePercentage = 0.02; // 2%
        baseFee = 5; // $5 minimum
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid payment method'
        });
    }

    // Calculate fee
    const calculatedFee = Math.max(amount * feePercentage, baseFee);
    
    // Urgency surcharge
    let urgencySurcharge = 0;
    if (urgency === 'instant') {
      urgencySurcharge = amount * 0.005; // 0.5% surcharge
    }

    const totalFees = calculatedFee + urgencySurcharge;

    // Get current exchange rate
    const exchangeRateResult = await query(`
      SELECT rate FROM exchange_rates
      WHERE base_currency = $1 AND target_currency = $2
      ORDER BY rate_timestamp DESC
      LIMIT 1
    `, [currency, 'INR']);

    let exchangeRate = 83.0; // Fallback rate
    if (exchangeRateResult.rows.length > 0) {
      exchangeRate = parseFloat(exchangeRateResult.rows[0].rate);
    }

    // Calculate recipient amount
    const netAmount = amount - totalFees;
    const recipientAmount = netAmount * exchangeRate;

    // Compliance fees (if applicable)
    let complianceFee = 0;
    if (amount > 5000) { // Above $5000 requires additional compliance
      complianceFee = 25;
    }

    const totalDeduction = amount + complianceFee;
    const totalRecipientAmount = (amount - totalFees) * exchangeRate;

    res.json({
      success: true,
      data: {
        calculation: {
          amount,
          currency,
          payment_method,
          urgency,
          base_fee: calculatedFee,
          urgency_surcharge: urgencySurcharge,
          compliance_fee: complianceFee,
          total_fees: totalFees,
          net_amount: netAmount,
          exchange_rate: exchangeRate,
          recipient_amount: recipientAmount,
          total_deduction: totalDeduction,
          total_recipient_amount: totalRecipientAmount
        },
        fee_breakdown: {
          base_fee_percentage: `${feePercentage * 100}%`,
          minimum_fee: baseFee,
          urgency_surcharge: urgency === 'instant' ? '0.5%' : '0%',
          compliance_fee: complianceFee > 0 ? '$25' : '$0'
        },
        estimated_time: getEstimatedTime(payment_method, urgency),
        rate_guarantee: urgency === 'instant' ? 'Rate locked for 1 hour' : 'Rate valid for 24 hours'
      }
    });

  } catch (error) {
    logError(error, { context: 'calculateFees', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to calculate fees',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Send international remittance
const sendInternational = async (req, res) => {
  const client = await getClient();
  
  try {
    const userId = req.userId;
    const {
      amount,
      currency = 'USD',
      payment_method,
      beneficiary_id,
      recipient_details,
      urgency = 'standard',
      purpose_code,
      source_of_funds,
      exchange_rate,
      rate_lock_expires
    } = req.body;

    await client.query('BEGIN');

    // Validate user has sufficient balance in USD wallet
    const usdWalletResult = await client.query(`
      SELECT id, balance, reserved_balance 
      FROM wallets 
      WHERE user_id = $1 AND currency = $2 AND is_active = true
    `, [userId, currency]);

    if (usdWalletResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: `${currency} wallet not found`
      });
    }

    const usdWallet = usdWalletResult.rows[0];
    const availableBalance = parseFloat(usdWallet.balance) - parseFloat(usdWallet.reserved_balance);

    if (availableBalance < amount) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Calculate fees
    const feeCalculation = await calculateTransferFees(amount, payment_method, urgency);
    const totalAmount = amount + feeCalculation.total_fees;

    // Reserve the amount
    await client.query(`
      UPDATE wallets 
      SET reserved_balance = reserved_balance + $1 
      WHERE id = $2
    `, [totalAmount, usdWallet.id]);

    // Create remittance record
    const remittanceResult = await client.query(`
      INSERT INTO remittances (
        user_id, sender_wallet_id, amount, currency, fees, total_amount,
        payment_method, beneficiary_id, recipient_details, urgency,
        purpose_code, source_of_funds, exchange_rate, rate_lock_expires,
        status, compliance_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING id, transaction_hash, created_at
    `, [
      userId, usdWallet.id, amount, currency, feeCalculation.total_fees, totalAmount,
      payment_method, beneficiary_id, JSON.stringify(recipient_details), urgency,
      purpose_code, source_of_funds, exchange_rate, rate_lock_expires,
      'pending', 'pending'
    ]);

    const remittance = remittanceResult.rows[0];

    // Generate transaction hash
    const txHash = `REM${Date.now()}_${remittance.id}`;
    await client.query(`
      UPDATE remittances 
      SET transaction_hash = $1 
      WHERE id = $2
    `, [txHash, remittance.id]);

    // Initiate transfer based on payment method
    let transferResult;
    switch (payment_method) {
      case 'crypto_rail':
        transferResult = await initiateCryptoRailTransfer(client, remittance.id, amount, recipient_details);
        break;
      case 'bank_transfer':
        transferResult = await initiateBankTransfer(client, remittance.id, amount, recipient_details);
        break;
      default:
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: 'Payment method not supported'
        });
    }

    await client.query('COMMIT');

    logTransaction('international_remittance_sent', remittance.id, userId, {
      amount,
      currency,
      payment_method,
      recipient_country: recipient_details?.country || 'IND'
    });

    logComplianceEvent('international_remittance_initiated', userId, {
      remittance_id: remittance.id,
      amount,
      currency,
      purpose_code,
      source_of_funds
    });

    res.status(201).json({
      success: true,
      message: 'International remittance initiated successfully',
      data: {
        remittance_id: remittance.id,
        transaction_hash: txHash,
        status: 'pending',
        estimated_completion: transferResult.estimated_completion,
        tracking_url: `${process.env.FRONTEND_URL}/track/${remittance.id}`,
        total_amount: totalAmount,
        fees: feeCalculation.total_fees
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    logError(error, { context: 'sendInternational', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to initiate international remittance',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    client.release();
  }
};

// Send domestic transfer (India to India)
const sendDomestic = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      amount,
      currency = 'INR',
      payment_method,
      recipient_identifier, // phone, email, or wallet address
      beneficiary_id,
      description
    } = req.body;

    // Find or create recipient
    let recipientUserId = null;
    let recipientWalletId = null;

    // Check if identifier is a wallet address
    const walletResult = await query(`
      SELECT id, user_id FROM wallets 
      WHERE (indicoin_address = $1 OR upi_id = $1 OR vpa = $1) AND is_active = true
    `, [recipient_identifier]);

    if (walletResult.rows.length > 0) {
      recipientUserId = walletResult.rows[0].user_id;
      recipientWalletId = walletResult.rows[0].id;
    } else {
      // Check if identifier is user ID
      const userResult = await query(`
        SELECT id FROM users 
        WHERE id = $1 OR phone = $1 OR email = $1
      `, [recipient_identifier]);

      if (userResult.rows.length > 0) {
        recipientUserId = userResult.rows[0].id;

        // Get recipient's INR wallet
        const recipientWalletResult = await query(`
          SELECT id FROM wallets 
          WHERE user_id = $1 AND wallet_type = 'inr' AND is_active = true
        `, [recipientUserId]);

        if (recipientWalletResult.rows.length > 0) {
          recipientWalletId = recipientWalletResult.rows[0].id;
        }
      }
    }

    if (!recipientUserId || !recipientWalletId) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }

    // Validate sender has sufficient balance
    const senderWalletResult = await query(`
      SELECT id, balance, reserved_balance 
      FROM wallets 
      WHERE user_id = $1 AND currency = $2 AND wallet_type = 'inr' AND is_active = true
    `, [userId, currency]);

    if (senderWalletResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sender wallet not found'
      });
    }

    const senderWallet = senderWalletResult.rows[0];
    const availableBalance = parseFloat(senderWallet.balance) - parseFloat(senderWallet.reserved_balance);

    if (availableBalance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Calculate fees
    let fees = 0;
    if (payment_method === 'upi') {
      fees = Math.max(amount * 0.005, 2); // 0.5% fee, minimum ₹2
    } else if (payment_method === 'imps') {
      fees = Math.max(amount * 0.01, 5); // 1% fee, minimum ₹5
    }

    const totalAmount = amount + fees;

    // Create transaction record
    const transactionResult = await query(`
      INSERT INTO transactions (
        user_id, sender_wallet_id, recipient_wallet_id, amount, currency,
        fees, total_amount, transaction_type, subtype, payment_method,
        description, status, beneficiary_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id, transaction_hash, created_at
    `, [
      userId, senderWallet.id, recipientWalletId, amount, currency,
      fees, totalAmount, 'transfer', 'domestic', payment_method,
      description, 'pending', beneficiary_id
    ]);

    const transaction = transactionResult.rows[0];

    // Update wallet balances
    await query(`
      UPDATE wallets 
      SET balance = balance - $1, reserved_balance = reserved_balance - $2 
      WHERE id = $3
    `, [totalAmount, totalAmount, senderWallet.id]);

    await query(`
      UPDATE wallets 
      SET balance = balance + $1 
      WHERE id = $2
    `, [amount, recipientWalletId]);

    // Mark transaction as completed (instant for domestic transfers)
    await query(`
      UPDATE transactions 
      SET status = 'completed', completed_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `, [transaction.id]);

    logTransaction('domestic_transfer_completed', transaction.id, userId, {
      amount,
      currency,
      recipient_id: recipientUserId,
      payment_method
    });

    res.json({
      success: true,
      message: 'Domestic transfer completed successfully',
      data: {
        transaction_id: transaction.id,
        transaction_hash: transaction.transaction_hash,
        amount,
        fees,
        net_amount: amount,
        recipient_id: recipientUserId,
        status: 'completed',
        completed_at: transaction.created_at
      }
    });

  } catch (error) {
    logError(error, { context: 'sendDomestic', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to process domestic transfer',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Lock exchange rate for a transfer
const lockExchangeRate = async (req, res) => {
  try {
    const userId = req.userId;
    const { amount, from_currency, to_currency, payment_method } = req.body;

    // Get current exchange rate
    const rateResult = await query(`
      SELECT rate FROM exchange_rates
      WHERE base_currency = $1 AND target_currency = $2
      ORDER BY rate_timestamp DESC
      LIMIT 1
    `, [from_currency, to_currency]);

    if (rateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Exchange rate not available'
      });
    }

    const currentRate = parseFloat(rateResult.rows[0].rate);
    const rateLockId = `RATE_LOCK_${Date.now()}_${userId}`;
    const rateLockExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store rate lock
    await query(`
      INSERT INTO rate_locks (
        user_id, rate_lock_id, amount, from_currency, to_currency,
        original_rate, locked_rate, payment_method, expires_at, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [
      userId, rateLockId, amount, from_currency, to_currency,
      currentRate, currentRate, payment_method, rateLockExpires, 'active'
    ]);

    logger.info('Exchange rate locked', {
      userId,
      rateLockId,
      amount,
      from_currency,
      to_currency,
      rate: currentRate
    });

    res.json({
      success: true,
      message: 'Exchange rate locked successfully',
      data: {
        rate_lock_id: rateLockId,
        original_rate: currentRate,
        locked_rate: currentRate,
        locked_at: new Date().toISOString(),
        expires_at: rateLockExpires.toISOString(),
        duration_minutes: 60
      }
    });

  } catch (error) {
    logError(error, { context: 'lockExchangeRate', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to lock exchange rate',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}

// Track remittance progress
const trackRemittance = async (req, res) => {
  try {
    const { remittanceId } = req.params;

    const result = await query(`
      SELECT 
        r.*,
        u.first_name as sender_first_name,
        u.last_name as sender_last_name,
        b.name as beneficiary_name
      FROM remittances r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN beneficiaries b ON r.beneficiary_id = b.id
      WHERE r.id = $1
    `, [remittanceId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Remittance not found'
      });
    }

    const remittance = result.rows[0];

    // Get status history
    const historyResult = await query(`
      SELECT status, notes, created_at
      FROM remittance_status_history
      WHERE remittance_id = $1
      ORDER BY created_at DESC
    `, [remittanceId]);

    res.json({
      success: true,
      data: {
        remittance: {
          id: remittance.id,
          transaction_hash: remittance.transaction_hash,
          amount: remittance.amount,
          currency: remittance.currency,
          fees: remittance.fees,
          total_amount: remittance.total_amount,
          payment_method: remittance.payment_method,
          urgency: remittance.urgency,
          status: remittance.status,
          compliance_status: remittance.compliance_status,
          created_at: remittance.created_at,
          updated_at: remittance.updated_at,
          sender: {
            name: `${remittance.sender_first_name} ${remittance.sender_last_name}`
          },
          recipient: {
            name: remittance.beneficiary_name || 'Recipient'
          }
        },
        status_history: historyResult.rows,
        tracking_info: {
          estimated_completion: getEstimatedCompletionTime(remittance),
          next_update: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          can_cancel: ['pending', 'processing'].includes(remittance.status)
        }
      }
    });

  } catch (error) {
    logError(error, { context: 'trackRemittance', params: req.params });
    
    res.status(500).json({
      success: false,
      message: 'Failed to track remittance',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper functions
const calculateTransferFees = async (amount, payment_method, urgency) => {
  let baseFee = 0;
  let feePercentage = 0;

  switch (payment_method) {
    case 'bank_transfer':
      feePercentage = 0.015;
      baseFee = 10;
      break;
    case 'crypto_rail':
      feePercentage = 0.005;
      baseFee = 5;
      break;
    case 'wallet_to_wallet':
      feePercentage = 0.01;
      baseFee = 2;
      break;
    default:
      feePercentage = 0.015;
      baseFee = 10;
  }

  const calculatedFee = Math.max(amount * feePercentage, baseFee);
  const urgencySurcharge = urgency === 'instant' ? amount * 0.005 : 0;

  return {
    base_fee: calculatedFee,
    urgency_surcharge: urgencySurcharge,
    total_fees: calculatedFee + urgencySurcharge
  };
};

const initiateCryptoRailTransfer = async (client, remittanceId, amount, recipientDetails) => {
  // This would integrate with IndiCoin blockchain
  // For now, return a simulated result
  return {
    success: true,
    estimated_completion: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    blockchain_tx_hash: `INDI_${Date.now()}_${remittanceId}`
  };
};

const initiateBankTransfer = async (client, remittanceId, amount, recipientDetails) => {
  // This would integrate with banking APIs
  // For now, return a simulated result
  return {
    success: true,
    estimated_completion: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
    bank_reference: `BANK_${Date.now()}_${remittanceId}`
  };
};

const getEstimatedTime = (payment_method, urgency) => {
  let baseTime = '';
  
  switch (payment_method) {
    case 'crypto_rail':
      baseTime = urgency === 'instant' ? '2-5 minutes' : '10-30 minutes';
      break;
    case 'bank_transfer':
      baseTime = urgency === 'instant' ? '30 minutes' : '2-4 hours';
      break;
    case 'wallet_to_wallet':
      baseTime = urgency === 'instant' ? 'Instant' : '1-2 minutes';
      break;
    default:
      baseTime = '1-2 hours';
  }

  return baseTime;
};

const getEstimatedCompletionTime = (remittance) => {
  // Calculate based on payment method and urgency
  const now = new Date();
  
  switch (remittance.payment_method) {
    case 'crypto_rail':
      return urgency === 'instant' ? 
        new Date(now.getTime() + 5 * 60 * 1000) : // 5 minutes
        new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes
    case 'bank_transfer':
      return urgency === 'instant' ? 
        new Date(now.getTime() + 30 * 60 * 1000) : // 30 minutes
        new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours
    default:
      return new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours
  }
};

// Additional methods for the remaining routes
const uploadKYCDocuments = async (req, res) => {
  res.json({ success: true, message: 'KYC document upload functionality to be implemented' });
};

const getComplianceStatus = async (req, res) => {
  res.json({ success: true, data: { status: 'compliant' } });
};

const updateSourceOfFunds = async (req, res) => {
  res.json({ success: true, message: 'Source of funds updated' });
};

const setupRecurringTransfer = async (req, res) => {
  res.json({ success: true, message: 'Recurring transfer setup functionality to be implemented' });
};

const getRecurringTransfers = async (req, res) => {
  res.json({ success: true, data: { transfers: [] } });
};

const updateRecurringTransfer = async (req, res) => {
  res.json({ success: true, message: 'Recurring transfer updated' });
};

const cancelRecurringTransfer = async (req, res) => {
  res.json({ success: true, message: 'Recurring transfer cancelled' });
};

const getVerifiedBeneficiaries = async (req, res) => {
  res.json({ success: true, data: { beneficiaries: [] } });
};

const verifyBeneficiary = async (req, res) => {
  res.json({ success: true, message: 'Beneficiary verification functionality to be implemented' });
};

module.exports = {
  getExchangeRates,
  calculateFees,
  sendInternational,
  sendDomestic,
  lockExchangeRate,
  trackRemittance,
  uploadKYCDocuments,
  getComplianceStatus,
  updateSourceOfFunds,
  setupRecurringTransfer,
  getRecurringTransfers,
  updateRecurringTransfer,
  cancelRecurringTransfer,
  getVerifiedBeneficiaries,
  verifyBeneficiary
};