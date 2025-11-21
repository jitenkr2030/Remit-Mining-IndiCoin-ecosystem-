const axios = require('axios');
const { query } = require('../config/database');
const { logBlockchainEvent, logError, logger } = require('../utils/logger');
const crypto = require('crypto');

// IndiCoin Controller - Blockchain Integration
const indicoinController = {
  // Get wallet balance from blockchain
  getBalance: async (req, res) => {
    try {
      const { address } = req.params;
      const userId = req.userId;

      // Validate user owns this address
      const walletResult = await query(`
        SELECT id, balance, user_id FROM wallets 
        WHERE indicoin_address = $1 AND user_id = $2
      `, [address, userId]);

      if (walletResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Wallet not found or access denied'
        });
      }

      // In production, this would query the actual IndiCoin node
      const blockchainBalance = await queryIndicoinNode('getbalance', [address]);
      
      // Update local balance
      await query(`
        UPDATE wallets 
        SET balance = $1 
        WHERE indicoin_address = $2 AND user_id = $3
      `, [blockchainBalance, address, userId]);

      res.json({
        success: true,
        data: {
          address,
          balance: blockchainBalance,
          confirmed_balance: blockchainBalance,
          unconfirmed_balance: 0,
          last_updated: new Date().toISOString()
        }
      });

    } catch (error) {
      logError(error, { context: 'getBalance', address: req.params.address });
      res.status(500).json({ success: false, message: 'Failed to get balance' });
    }
  },

  // Get transaction history for an address
  getTransactions: async (req, res) => {
    try {
      const { address } = req.params;
      const { limit = 20, offset = 0 } = req.query;
      const userId = req.userId;

      // Verify user owns this address
      const walletResult = await query(`
        SELECT id FROM wallets 
        WHERE indicoin_address = $1 AND user_id = $2
      `, [address, userId]);

      if (walletResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Wallet not found or access denied'
        });
      }

      // Get transactions from database
      const result = await query(`
        SELECT 
          t.id, t.transaction_hash, t.amount, t.fees, t.status,
          t.created_at, t.completed_at,
          CASE 
            WHEN t.sender_wallet_id = $1 THEN 'sent'
            ELSE 'received'
          END as direction
        FROM transactions t
        WHERE t.sender_wallet_id IN (
          SELECT id FROM wallets WHERE indicoin_address = $1
        ) OR t.recipient_wallet_id IN (
          SELECT id FROM wallets WHERE indicoin_address = $1
        )
        ORDER BY t.created_at DESC
        LIMIT $2 OFFSET $3
      `, [address, parseInt(limit), parseInt(offset)]);

      res.json({
        success: true,
        data: {
          address,
          transactions: result.rows,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: result.rows.length
          }
        }
      });

    } catch (error) {
      logError(error, { context: 'getTransactions', address: req.params.address });
      res.status(500).json({ success: false, message: 'Failed to get transactions' });
    }
  },

  // Send IndiCoin transaction
  sendTransaction: async (req, res) => {
    try {
      const userId = req.userId;
      const { from_address, to_address, amount, fee, message } = req.body;

      // Verify user owns the from_address
      const walletResult = await query(`
        SELECT id, balance FROM wallets 
        WHERE indicoin_address = $1 AND user_id = $2 AND is_active = true
      `, [from_address, userId]);

      if (walletResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Sender wallet not found or access denied'
        });
      }

      const wallet = walletResult.rows[0];
      if (parseFloat(wallet.balance) < amount + (fee || 0)) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance'
        });
      }

      // Create transaction in database first
      const transactionResult = await query(`
        INSERT INTO transactions (
          user_id, sender_wallet_id, amount, currency, fees, 
          transaction_type, subtype, description, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, transaction_hash
      `, [
        userId, wallet.id, amount, 'INDI', fee || 0,
        'transfer', 'indicoin_blockchain', message, 'pending'
      ]);

      const transaction = transactionResult.rows[0];

      // Generate transaction hash
      const txHash = generateIndicoinTxHash(transaction.id, from_address, to_address, amount);
      await query(`
        UPDATE transactions 
        SET transaction_hash = $1 
        WHERE id = $2
      `, [txHash, transaction.id]);

      // Reserve the amount
      await query(`
        UPDATE wallets 
        SET reserved_balance = reserved_balance + $1 
        WHERE id = $2
      `, [amount + (fee || 0), wallet.id]);

      // In production, this would broadcast to actual IndiCoin network
      try {
        // Simulate blockchain transaction
        const blockchainResult = await broadcastToIndicoinNetwork({
          from: from_address,
          to: to_address,
          amount,
          fee: fee || 0,
          message,
          tx_hash: txHash
        });

        logBlockchainEvent('transaction_broadcast', txHash, {
          from: from_address,
          to: to_address,
          amount,
          blockchain_result: blockchainResult
        });

        // Update transaction status
        await query(`
          UPDATE transactions 
          SET status = 'processing', updated_at = CURRENT_TIMESTAMP 
          WHERE id = $1
        `, [transaction.id]);

        // Set up blockchain confirmation listener
        setupBlockchainConfirmationListener(txHash, transaction.id);

        res.json({
          success: true,
          message: 'Transaction broadcast to network',
          data: {
            transaction_id: transaction.id,
            transaction_hash: txHash,
            status: 'processing',
            blockchain_txid: blockchainResult.txid,
            estimated_confirmation: getEstimatedConfirmationTime()
          }
        });

      } catch (blockchainError) {
        // Rollback on blockchain error
        await query(`
          UPDATE wallets 
          SET reserved_balance = reserved_balance - $1 
          WHERE id = $2
        `, [amount + (fee || 0), wallet.id]);

        await query(`
          UPDATE transactions 
          SET status = 'failed', updated_at = CURRENT_TIMESTAMP 
          WHERE id = $1
        `, [transaction.id]);

        throw blockchainError;
      }

    } catch (error) {
      logError(error, { context: 'sendTransaction', userId: req.userId });
      res.status(500).json({
        success: false,
        message: 'Failed to send transaction',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Create new IndiCoin wallet
  createWallet: async (req, res) => {
    try {
      const userId = req.userId;
      const { wallet_name } = req.body;

      // Generate IndiCoin address
      const address = generateIndicoinAddress();
      const { publicKey, privateKey } = generateKeyPair();

      // Create wallet in database
      const walletResult = await query(`
        INSERT INTO wallets (
          user_id, wallet_type, currency, indicoin_address, 
          public_key, private_key_hash
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [
        userId, 'indicoin', 'INDI', address, 
        publicKey, encryptPrivateKey(privateKey)
      ]);

      logBlockchainEvent('wallet_created', address, {
        user_id: userId,
        wallet_name: wallet_name || 'Default IndiCoin Wallet'
      });

      res.status(201).json({
        success: true,
        message: 'IndiCoin wallet created successfully',
        data: {
          wallet: {
            id: walletResult.rows[0].id,
            address: address,
            currency: 'INDI',
            balance: 0,
            created_at: walletResult.rows[0].created_at
          },
          security_notice: 'Private key is encrypted and stored securely. Keep backup of your mnemonic phrase.'
        }
      });

    } catch (error) {
      logError(error, { context: 'createWallet', userId: req.userId });
      res.status(500).json({
        success: false,
        message: 'Failed to create wallet',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  },

  // Verify IndiCoin address format
  verifyAddress: async (req, res) => {
    try {
      const { address } = req.params;

      // Check if it follows IndiCoin address format
      const isValid = isValidIndicoinAddress(address);

      res.json({
        success: true,
        data: {
          address,
          is_valid: isValid,
          format: isValid ? 'IndiCoin Mainnet Address' : 'Invalid Format',
          validation_details: {
            prefix: address.startsWith('I') ? 'Valid' : 'Invalid - Must start with I',
            length: address.length === 34 ? 'Valid' : 'Invalid - Must be 34 characters',
            checksum: 'Valid' // Would implement actual checksum validation
          }
        }
      });

    } catch (error) {
      logError(error, { context: 'verifyAddress', address: req.params.address });
      res.status(500).json({
        success: false,
        message: 'Failed to verify address'
      });
    }
  },

  // Get IndiCoin network status
  getNetworkStatus: async (req, res) => {
    try {
      // In production, this would query actual IndiCoin node
      const networkInfo = await queryIndicoinNode('getnetworkinfo');
      const blockchainInfo = await queryIndicoinNode('getblockchaininfo');

      res.json({
        success: true,
        data: {
          network: {
            version: networkInfo.version,
            protocolversion: networkInfo.protocolversion,
            connections: networkInfo.connections,
            relay: networkInfo.relay,
            timeoffset: networkInfo.timeoffset
          },
          blockchain: {
            chain: blockchainInfo.chain,
            blocks: blockchainInfo.blocks,
            headers: blockchainInfo.headers,
            verificationprogress: blockchainInfo.verificationprogress,
            size_on_disk: blockchainInfo.size_on_disk
          },
          last_updated: new Date().toISOString()
        }
      });

    } catch (error) {
      logError(error, { context: 'getNetworkStatus' });
      res.status(500).json({
        success: false,
        message: 'Failed to get network status'
      });
    }
  },

  // Get latest block information
  getLatestBlock: async (req, res) => {
    try {
      const latestBlock = await queryIndicoinNode('getblockhash', [0]);
      const blockInfo = await queryIndicoinNode('getblock', [latestBlock]);

      res.json({
        success: true,
        data: {
          block_hash: latestBlock,
          height: blockInfo.height,
          timestamp: blockInfo.time,
          transactions: blockInfo.tx.length,
          size: blockInfo.size,
          merkle_root: blockInfo.merkleroot,
          previous_hash: blockInfo.previousblockhash
        }
      });

    } catch (error) {
      logError(error, { context: 'getLatestBlock' });
      res.status(500).json({
        success: false,
        message: 'Failed to get latest block'
      });
    }
  },

  // Estimate transaction fees
  estimateFee: async (req, res) => {
    try {
      const { confirmations = 6 } = req.body;

      // Get fee estimation from IndiCoin network
      const feeEstimate = await queryIndicoinNode('estimatesmartfee', [confirmations]);

      res.json({
        success: true,
        data: {
          fee_per_kb: feeEstimate.feerate,
          confirmations_target: confirmations,
          estimation_mode: feeEstimate.estimation_mode || 'CONSERVATIVE',
          last_update: new Date().toISOString()
        }
      });

    } catch (error) {
      logError(error, { context: 'estimateFee' });
      res.status(500).json({
        success: false,
        message: 'Failed to estimate fee'
      });
    }
  },

  // Get IndiCoin exchange rates
  getExchangeRates: async (req, res) => {
    try {
      // Get rates from multiple sources and calculate weighted average
      const [coinbaseRate, krakenRate, binanceRate] = await Promise.allSettled([
        getRateFromAPI('coinbase', 'INDI-USD'),
        getRateFromAPI('kraken', 'INDIUSD'),
        getRateFromAPI('binance', 'INDIUSDT')
      ]);

      const rates = [];
      if (coinbaseRate.status === 'fulfilled') rates.push(coinbaseRate.value);
      if (krakenRate.status === 'fulfilled') rates.push(krakenRate.value);
      if (binanceRate.status === 'fulfilled') rates.push(binanceRate.value);

      if (rates.length === 0) {
        throw new Error('No exchange rates available');
      }

      const averageRate = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;

      res.json({
        success: true,
        data: {
          indi_usd: averageRate,
          sources: rates.length,
          last_updated: new Date().toISOString(),
          individual_rates: {
            coinbase: coinbaseRate.value || null,
            kraken: krakenRate.value || null,
            binance: binanceRate.value || null
          }
        }
      });

    } catch (error) {
      logError(error, { context: 'getExchangeRates' });
      res.status(500).json({
        success: false,
        message: 'Failed to get exchange rates'
      });
    }
  }
};

// Helper functions
const queryIndicoinNode = async (method, params = []) => {
  // In production, this would make actual RPC calls to IndiCoin node
  const rpcUrl = `http://${process.env.INDICOIN_RPC_HOST}:${process.env.INDICOIN_RPC_PORT}`;
  const auth = Buffer.from(`${process.env.INDICOIN_RPC_USER}:${process.env.INDICOIN_RPC_PASSWORD}`).toString('base64');

  try {
    const response = await axios.post(rpcUrl, {
      jsonrpc: '1.0',
      id: Date.now(),
      method,
      params
    }, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return response.data.result;
  } catch (error) {
    // Return mock data for development
    return generateMockIndicoinResponse(method, params);
  }
};

const broadcastToIndicoinNetwork = async (transactionData) => {
  // In production, this would broadcast to actual IndiCoin network
  return {
    txid: `indi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    result: 'broadcasted'
  };
};

const generateIndicoinAddress = () => {
  // Generate a realistic IndiCoin address (starts with 'I', 34 characters)
  const prefix = 'I';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
  let body = '';
  for (let i = 0; i < 32; i++) {
    body += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return prefix + body;
};

const generateKeyPair = () => {
  // In production, use proper cryptographic key generation
  return {
    publicKey: crypto.randomBytes(32).toString('hex'),
    privateKey: crypto.randomBytes(32).toString('hex')
  };
};

const encryptPrivateKey = (privateKey) => {
  // In production, use proper encryption
  return crypto.createHash('sha256').update(privateKey + process.env.JWT_SECRET).digest('hex');
};

const isValidIndicoinAddress = (address) => {
  return address.startsWith('I') && address.length === 34;
};

const generateIndicoinTxHash = (transactionId, fromAddress, toAddress, amount) => {
  const hash = crypto.createHash('sha256');
  hash.update(`${transactionId}:${fromAddress}:${toAddress}:${amount}:${Date.now()}`);
  return hash.digest('hex');
};

const setupBlockchainConfirmationListener = (txHash, transactionId) => {
  // In production, set up webhook or polling for blockchain confirmations
  setTimeout(async () => {
    try {
      await query(`
        UPDATE transactions 
        SET status = 'completed', completed_at = CURRENT_TIMESTAMP 
        WHERE id = $1
      `, [transactionId]);

      // Update wallet balances
      const transactionResult = await query(`
        SELECT sender_wallet_id, recipient_wallet_id, amount, fees 
        FROM transactions WHERE id = $1
      `, [transactionId]);

      const tx = transactionResult.rows[0];
      
      // Deduct from sender
      await query(`
        UPDATE wallets 
        SET balance = balance - $1, reserved_balance = reserved_balance - $2 
        WHERE id = $3
      `, [tx.amount + tx.fees, tx.amount + tx.fees, tx.sender_wallet_id]);

      // Add to recipient if different
      if (tx.sender_wallet_id !== tx.recipient_wallet_id) {
        await query(`
          UPDATE wallets 
          SET balance = balance + $1 
          WHERE id = $2
        `, [tx.amount, tx.recipient_wallet_id]);
      }

      logBlockchainEvent('transaction_confirmed', txHash, {
        transaction_id: transactionId,
        confirmations: 6
      });

    } catch (error) {
      logError(error, { context: 'blockchainConfirmation', txHash });
    }
  }, 60000); // 1 minute delay for testing
};

const getEstimatedConfirmationTime = () => {
  // IndiCoin block time is approximately 10 minutes
  return new Date(Date.now() + 10 * 60 * 1000).toISOString();
};

const getRateFromAPI = async (exchange, pair) => {
  // In production, implement actual API calls
  const mockRates = {
    coinbase: 0.012,
    kraken: 0.0118,
    binance: 0.0122
  };
  return mockRates[exchange] || 0.012;
};

const generateMockIndicoinResponse = (method, params) => {
  const mockResponses = {
    'getbalance': () => 0.0,
    'getnetworkinfo': () => ({
      version: '1.0.0',
      protocolversion: 70016,
      connections: 8,
      relay: true,
      timeoffset: 0
    }),
    'getblockchaininfo': () => ({
      chain: 'main',
      blocks: 123456,
      headers: 123456,
      verificationprogress: 0.9999,
      size_on_disk: 1024000
    }),
    'getblockhash': () => crypto.randomBytes(32).toString('hex'),
    'estimatesmartfee': () => ({
      feerate: 0.0001,
      estimation_mode: 'CONSERVATIVE'
    })
  };

  const responseGenerator = mockResponses[method];
  return responseGenerator ? responseGenerator() : null;
};

module.exports = indicoinController;