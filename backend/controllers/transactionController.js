const { query, getClient } = require('../config/database');
const { 
  logTransaction, 
  logError, 
  logger 
} = require('../utils/logger');

// Get transaction history with pagination and filtering
const getTransactions = async (req, res) => {
  try {
    const userId = req.userId;
    const { 
      page = 1, 
      limit = 10, 
      sort = 'created_at', 
      order = 'desc',
      transaction_type,
      status,
      start_date,
      end_date
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let whereClause = 'WHERE user_id = $1';
    let queryParams = [userId];
    let paramCount = 2;

    // Add filters
    if (transaction_type) {
      whereClause += ` AND transaction_type = $${paramCount}`;
      queryParams.push(transaction_type);
      paramCount++;
    }

    if (status) {
      whereClause += ` AND status = $${paramCount}`;
      queryParams.push(status);
      paramCount++;
    }

    if (start_date) {
      whereClause += ` AND created_at >= $${paramCount}`;
      queryParams.push(start_date);
      paramCount++;
    }

    if (end_date) {
      whereClause += ` AND created_at <= $${paramCount}`;
      queryParams.push(end_date);
      paramCount++;
    }

    // Build query with proper sorting
    const validSortColumns = ['created_at', 'amount', 'status', 'transaction_type'];
    const sortColumn = validSortColumns.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM transactions ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].total);

    // Get transactions
    const transactionsQuery = `
      SELECT 
        id, transaction_hash, transaction_type, subtype, amount, currency, 
        fees, total_amount, exchange_rate, status, payment_method, 
        purpose_code, created_at, updated_at, completed_at, description
      FROM transactions 
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    
    queryParams.push(parseInt(limit), offset);
    
    const result = await query(transactionsQuery, queryParams);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        transactions: result.rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total_pages: totalPages,
          total_records: total,
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        },
        filters: {
          transaction_type,
          status,
          start_date,
          end_date
        }
      }
    });

  } catch (error) {
    logError(error, { context: 'getTransactions', userId: req.userId, query: req.query });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get specific transaction details
const getTransactionDetails = async (req, res) => {
  try {
    const userId = req.userId;
    const { transactionId } = req.params;

    const result = await query(`
      SELECT 
        t.*,
        sw.wallet_type as sender_wallet_type,
        rw.wallet_type as recipient_wallet_type,
        u.first_name as sender_first_name,
        u.last_name as sender_last_name,
        ru.first_name as recipient_first_name,
        ru.last_name as recipient_last_name
      FROM transactions t
      LEFT JOIN wallets sw ON t.sender_wallet_id = sw.id
      LEFT JOIN wallets rw ON t.recipient_wallet_id = rw.id
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN users ru ON rw.user_id = ru.id
      WHERE t.id = $1 AND (t.user_id = $2 OR rw.user_id = $2)
    `, [transactionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const transaction = result.rows[0];

    // Get transaction status history
    const statusHistoryResult = await query(`
      SELECT status, notes, created_at
      FROM transaction_status_history
      WHERE transaction_id = $1
      ORDER BY created_at DESC
    `, [transactionId]);

    // Get related transactions (if any)
    const relatedTransactionsResult = await query(`
      SELECT id, transaction_type, amount, status, created_at
      FROM transactions
      WHERE parent_transaction_id = $1
      ORDER BY created_at DESC
    `, [transactionId]);

    res.json({
      success: true,
      data: {
        transaction,
        status_history: statusHistoryResult.rows,
        related_transactions: relatedTransactionsResult.rows
      }
    });

  } catch (error) {
    logError(error, { context: 'getTransactionDetails', userId: req.userId, transactionId: req.params.transactionId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Create new transaction
const createTransaction = async (req, res) => {
  const client = await getClient();
  
  try {
    const userId = req.userId;
    const {
      sender_wallet_id,
      recipient_identifier,
      amount,
      currency = 'INR',
      transaction_type,
      subtype,
      payment_method,
      exchange_rate,
      purpose_code,
      source_of_funds,
      notes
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

    // Find or create recipient wallet based on identifier
    let recipientWalletId = null;
    let beneficiaryId = null;

    // Check if identifier is an existing beneficiary
    const beneficiaryResult = await client.query(
      'SELECT * FROM beneficiaries WHERE user_id = $1 AND (phone = $2 OR email = $3)',
      [userId, recipient_identifier, recipient_identifier]
    );

    if (beneficiaryResult.rows.length > 0) {
      beneficiaryId = beneficiaryResult.rows[0].id;
    }

    // Calculate fees (simplified calculation)
    let fees = 0;
    if (payment_method === 'upi') {
      fees = Math.max(amount * 0.005, 2); // 0.5% fee, minimum ₹2
    } else if (payment_method === 'imps') {
      fees = Math.max(amount * 0.01, 5); // 1% fee, minimum ₹5
    } else if (payment_method === 'neft') {
      fees = Math.max(amount * 0.005, 10); // 0.5% fee, minimum ₹10
    }

    const totalAmount = amount + fees;

    // Reserve the amount
    await client.query(
      'UPDATE wallets SET reserved_balance = reserved_balance + $1 WHERE id = $2',
      [totalAmount, sender_wallet_id]
    );

    // Create transaction record
    const transactionResult = await client.query(`
      INSERT INTO transactions (
        user_id, sender_wallet_id, amount, currency, fees, total_amount,
        transaction_type, subtype, payment_method, exchange_rate,
        purpose_code, source_of_funds, notes, status, beneficiary_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING id, transaction_hash, created_at
    `, [
      userId, sender_wallet_id, amount, currency, fees, totalAmount,
      transaction_type, subtype, payment_method, exchange_rate,
      purpose_code, source_of_funds, notes, 'pending', beneficiaryId
    ]);

    const transaction = transactionResult.rows[0];

    // Generate transaction hash if not provided
    if (!transaction.transaction_hash) {
      const txHash = `TXN_${Date.now()}_${transaction.id}`;
      await client.query(
        'UPDATE transactions SET transaction_hash = $1 WHERE id = $2',
        [txHash, transaction.id]
      );
    }

    await client.query('COMMIT');

    logTransaction('transaction_created', transaction.id, userId, {
      amount,
      currency,
      transaction_type,
      payment_method
    });

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${userId}`).emit('transaction_update', {
        transaction_id: transaction.id,
        type: 'transaction_created',
        amount,
        status: 'pending'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: {
        transaction_id: transaction.id,
        transaction_hash: transaction.transaction_hash,
        status: 'pending',
        amount,
        fees,
        total_amount: totalAmount,
        created_at: transaction.created_at
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    logError(error, { context: 'createTransaction', userId: req.userId, body: req.body });
    
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  } finally {
    client.release();
  }
};

// Generate transaction receipt
const generateReceipt = async (req, res) => {
  try {
    const userId = req.userId;
    const { transactionId } = req.params;

    const result = await query(`
      SELECT 
        t.*,
        u.first_name as sender_first_name,
        u.last_name as sender_last_name,
        u.email as sender_email,
        sw.wallet_type as sender_wallet_type
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      JOIN wallets sw ON t.sender_wallet_id = sw.id
      WHERE t.id = $1 AND t.user_id = $2
    `, [transactionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const transaction = result.rows[0];

    // Generate receipt data
    const receiptData = {
      transaction_id: transaction.id,
      transaction_hash: transaction.transaction_hash,
      date: transaction.created_at,
      time: new Date(transaction.created_at).toLocaleTimeString(),
      sender: {
        name: `${transaction.sender_first_name} ${transaction.sender_last_name}`,
        email: transaction.sender_email
      },
      transaction_details: {
        type: transaction.transaction_type,
        subtype: transaction.subtype,
        amount: transaction.amount,
        currency: transaction.currency,
        fees: transaction.fees,
        total_amount: transaction.total_amount,
        payment_method: transaction.payment_method,
        status: transaction.status,
        purpose_code: transaction.purpose_code
      },
      notes: transaction.notes,
      indiremite_logo: 'https://indiremite.com/logo.png'
    };

    res.json({
      success: true,
      data: {
        receipt: receiptData
      }
    });

  } catch (error) {
    logError(error, { context: 'generateReceipt', userId: req.userId, transactionId: req.params.transactionId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to generate receipt',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get transaction status
const getTransactionStatus = async (req, res) => {
  try {
    const userId = req.userId;
    const { transactionId } = req.params;

    const result = await query(`
      SELECT id, status, status_history, created_at, updated_at, completed_at
      FROM transactions
      WHERE id = $1 AND user_id = $2
    `, [transactionId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const transaction = result.rows[0];

    res.json({
      success: true,
      data: {
        transaction_id: transaction.id,
        status: transaction.status,
        status_history: transaction.status_history,
        created_at: transaction.created_at,
        updated_at: transaction.updated_at,
        completed_at: transaction.completed_at,
        is_completed: transaction.status === 'completed',
        is_failed: transaction.status === 'failed',
        is_pending: ['pending', 'processing'].includes(transaction.status)
      }
    });

  } catch (error) {
    logError(error, { context: 'getTransactionStatus', userId: req.userId, transactionId: req.params.transactionId });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Advanced transaction search
const advancedSearch = async (req, res) => {
  try {
    const userId = req.userId;
    const { 
      query: searchQuery,
      min_amount,
      max_amount,
      transaction_types,
      statuses,
      date_from,
      date_to,
      payment_methods
    } = req.query;

    let whereClause = 'WHERE user_id = $1';
    let queryParams = [userId];
    let paramCount = 2;

    // Text search
    if (searchQuery) {
      whereClause += ` AND (
        transaction_hash ILIKE $${paramCount} OR 
        description ILIKE $${paramCount} OR
        purpose_code ILIKE $${paramCount}
      )`;
      queryParams.push(`%${searchQuery}%`);
      paramCount++;
    }

    // Amount range
    if (min_amount) {
      whereClause += ` AND amount >= $${paramCount}`;
      queryParams.push(parseFloat(min_amount));
      paramCount++;
    }

    if (max_amount) {
      whereClause += ` AND amount <= $${paramCount}`;
      queryParams.push(parseFloat(max_amount));
      paramCount++;
    }

    // Transaction types
    if (transaction_types) {
      const types = transaction_types.split(',');
      whereClause += ` AND transaction_type = ANY($${paramCount})`;
      queryParams.push(types);
      paramCount++;
    }

    // Statuses
    if (statuses) {
      const statusList = statuses.split(',');
      whereClause += ` AND status = ANY($${paramCount})`;
      queryParams.push(statusList);
      paramCount++;
    }

    // Payment methods
    if (payment_methods) {
      const methods = payment_methods.split(',');
      whereClause += ` AND payment_method = ANY($${paramCount})`;
      queryParams.push(methods);
      paramCount++;
    }

    // Date range
    if (date_from) {
      whereClause += ` AND created_at >= $${paramCount}`;
      queryParams.push(date_from);
      paramCount++;
    }

    if (date_to) {
      whereClause += ` AND created_at <= $${paramCount}`;
      queryParams.push(date_to);
      paramCount++;
    }

    const result = await query(`
      SELECT 
        id, transaction_hash, transaction_type, amount, currency,
        status, payment_method, created_at, description
      FROM transactions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT 100
    `, queryParams);

    res.json({
      success: true,
      data: {
        transactions: result.rows,
        search_criteria: {
          query: searchQuery,
          min_amount,
          max_amount,
          transaction_types: transaction_types?.split(','),
          statuses: statuses?.split(','),
          payment_methods: payment_methods?.split(','),
          date_from,
          date_to
        }
      }
    });

  } catch (error) {
    logError(error, { context: 'advancedSearch', userId: req.userId, query: req.query });
    
    res.status(500).json({
      success: false,
      message: 'Failed to search transactions',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get transaction analytics
const getTransactionAnalytics = async (req, res) => {
  try {
    const userId = req.userId;
    const { period = '30d' } = req.query;

    // Calculate date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    // Get transaction summary
    const summaryResult = await query(`
      SELECT 
        COUNT(*) as total_transactions,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_amount,
        SUM(CASE WHEN status = 'completed' THEN fees ELSE 0 END) as total_fees,
        AVG(CASE WHEN status = 'completed' THEN amount ELSE NULL END) as avg_transaction_amount,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as successful_transactions,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_transactions
      FROM transactions
      WHERE user_id = $1 AND created_at BETWEEN $2 AND $3
    `, [userId, startDate, endDate]);

    // Get transaction type breakdown
    const typeBreakdownResult = await query(`
      SELECT 
        transaction_type,
        COUNT(*) as count,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_amount
      FROM transactions
      WHERE user_id = $1 AND created_at BETWEEN $2 AND $3
      GROUP BY transaction_type
      ORDER BY total_amount DESC
    `, [userId, startDate, endDate]);

    // Get monthly trend
    const trendResult = await query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as transactions,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as amount
      FROM transactions
      WHERE user_id = $1 AND created_at BETWEEN $2 AND $3
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month
    `, [userId, startDate, endDate]);

    // Get top recipients
    const recipientsResult = await query(`
      SELECT 
        rw.user_id,
        u.first_name,
        u.last_name,
        COUNT(*) as transaction_count,
        SUM(CASE WHEN t.status = 'completed' THEN t.amount ELSE 0 END) as total_sent
      FROM transactions t
      JOIN wallets rw ON t.recipient_wallet_id = rw.id
      JOIN users u ON rw.user_id = u.id
      WHERE t.user_id = $1 AND t.created_at BETWEEN $2 AND $3
      GROUP BY rw.user_id, u.first_name, u.last_name
      ORDER BY total_sent DESC
      LIMIT 5
    `, [userId, startDate, endDate]);

    res.json({
      success: true,
      data: {
        period,
        date_range: {
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString()
        },
        summary: summaryResult.rows[0],
        transaction_type_breakdown: typeBreakdownResult.rows,
        monthly_trend: trendResult.rows,
        top_recipients: recipientsResult.rows
      }
    });

  } catch (error) {
    logError(error, { context: 'getTransactionAnalytics', userId: req.userId, query: req.query });
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Export transactions
const exportTransactions = async (req, res) => {
  try {
    const userId = req.userId;
    const { format = 'json', ...filters } = req.query;

    // Build the same query as getTransactions but for export
    const transactions = await getFilteredTransactions(userId, filters);

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(transactions);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="transactions_${Date.now()}.csv"`);
      res.send(csv);
    } else {
      // Return as JSON
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="transactions_${Date.now()}.json"`);
      res.json({
        success: true,
        data: {
          transactions,
          exported_at: new Date().toISOString()
        }
      });
    }

  } catch (error) {
    logError(error, { context: 'exportTransactions', userId: req.userId, query: req.query });
    
    res.status(500).json({
      success: false,
      message: 'Failed to export transactions',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper function to get filtered transactions
const getFilteredTransactions = async (userId, filters) => {
  // Implementation would mirror the getTransactions logic
  // This is a simplified version
  const result = await query(`
    SELECT 
      id, transaction_hash, transaction_type, amount, currency,
      status, payment_method, created_at, description
    FROM transactions
    WHERE user_id = $1
    ORDER BY created_at DESC
  `, [userId]);

  return result.rows;
};

// Helper function to convert to CSV
const convertToCSV = (transactions) => {
  const headers = ['ID', 'Hash', 'Type', 'Amount', 'Currency', 'Status', 'Payment Method', 'Date', 'Description'];
  const rows = transactions.map(t => [
    t.id,
    t.transaction_hash,
    t.transaction_type,
    t.amount,
    t.currency,
    t.status,
    t.payment_method,
    t.created_at,
    t.description || ''
  ]);

  return [headers, ...rows].map(row => row.join(',')).join('\n');
};

module.exports = {
  getTransactions,
  getTransactionDetails,
  createTransaction,
  generateReceipt,
  getTransactionStatus,
  advancedSearch,
  getTransactionAnalytics,
  exportTransactions
};