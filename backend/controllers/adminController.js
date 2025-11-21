const { query } = require('../config/database');
const { logError, logComplianceEvent } = require('../utils/logger');

// Admin Controller Placeholder
const adminController = {
  getDashboard: async (req, res) => {
    try {
      // Get system-wide statistics
      const stats = await query(`
        SELECT 
          (SELECT COUNT(*) FROM users WHERE is_active = true) as total_users,
          (SELECT COUNT(*) FROM transactions WHERE DATE(created_at) = CURRENT_DATE) as today_transactions,
          (SELECT COUNT(*) FROM agents WHERE is_active = true) as active_agents,
          (SELECT SUM(total_amount) FROM transactions WHERE status = 'completed' AND DATE(created_at) = CURRENT_DATE) as today_volume,
          (SELECT COUNT(*) FROM transactions WHERE status = 'failed' AND DATE(created_at) = CURRENT_DATE) as failed_transactions,
          (SELECT COUNT(*) FROM kyc_applications WHERE status = 'pending') as pending_kyc
      `);

      res.json({
        success: true,
        data: {
          dashboard: {
            ...stats.rows[0],
            today_volume: parseFloat(stats.rows[0].today_volume || 0),
            system_health: 'healthy',
            last_updated: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      logError(error, { context: 'getDashboard' });
      res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
    }
  },

  getUsers: async (req, res) => {
    try {
      const { page = 1, limit = 20, role, status } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      let whereClause = 'WHERE 1=1';
      let queryParams = [];
      let paramCount = 1;

      if (role) {
        whereClause += ` AND role = $${paramCount}`;
        queryParams.push(role);
        paramCount++;
      }

      if (status) {
        whereClause += ` AND is_active = $${paramCount}`;
        queryParams.push(status === 'active');
        paramCount++;
      }

      const result = await query(`
        SELECT id, email, phone, first_name, last_name, role, kyc_status, 
               is_active, created_at, last_login
        FROM users
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `, [...queryParams, parseInt(limit), offset]);

      res.json({
        success: true,
        data: {
          users: result.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: result.rows.length
          }
        }
      });
    } catch (error) {
      logError(error, { context: 'getUsers' });
      res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
  },

  getUserDetails: async (req, res) => {
    try {
      const { userId } = req.params;
      
      const userResult = await query(`
        SELECT * FROM users WHERE id = $1
      `, [userId]);

      if (userResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get user transactions
      const transactionsResult = await query(`
        SELECT COUNT(*) as total, 
               SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_volume
        FROM transactions WHERE user_id = $1
      `, [userId]);

      res.json({
        success: true,
        data: {
          user: userResult.rows[0],
          stats: transactionsResult.rows[0]
        }
      });
    } catch (error) {
      logError(error, { context: 'getUserDetails', userId: req.params.userId });
      res.status(500).json({ success: false, message: 'Failed to fetch user details' });
    }
  },

  updateUserStatus: async (req, res) => {
    try {
      const { userId } = req.params;
      const { is_active, reason } = req.body;

      await query(`
        UPDATE users SET is_active = $1 WHERE id = $2
      `, [is_active, userId]);

      logComplianceEvent('user_status_updated', userId, {
        admin_id: req.userId,
        new_status: is_active,
        reason
      });

      res.json({
        success: true,
        message: 'User status updated successfully'
      });
    } catch (error) {
      logError(error, { context: 'updateUserStatus', userId: req.params.userId });
      res.status(500).json({ success: false, message: 'Failed to update user status' });
    }
  },

  getAllTransactions: async (req, res) => {
    try {
      const { page = 1, limit = 50, status, transaction_type } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      let whereClause = 'WHERE 1=1';
      let queryParams = [];
      let paramCount = 1;

      if (status) {
        whereClause += ` AND status = $${paramCount}`;
        queryParams.push(status);
        paramCount++;
      }

      if (transaction_type) {
        whereClause += ` AND transaction_type = $${paramCount}`;
        queryParams.push(transaction_type);
        paramCount++;
      }

      const result = await query(`
        SELECT t.*, u.first_name, u.last_name, u.email
        FROM transactions t
        JOIN users u ON t.user_id = u.id
        ${whereClause}
        ORDER BY t.created_at DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `, [...queryParams, parseInt(limit), offset]);

      res.json({
        success: true,
        data: {
          transactions: result.rows
        }
      });
    } catch (error) {
      logError(error, { context: 'getAllTransactions' });
      res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
    }
  },

  getTransactionDetails: async (req, res) => {
    try {
      const { transactionId } = req.params;
      
      const result = await query(`
        SELECT t.*, u.first_name, u.last_name, u.email,
               sw.wallet_type as sender_wallet_type,
               rw.wallet_type as recipient_wallet_type
        FROM transactions t
        JOIN users u ON t.user_id = u.id
        LEFT JOIN wallets sw ON t.sender_wallet_id = sw.id
        LEFT JOIN wallets rw ON t.recipient_wallet_id = rw.id
        WHERE t.id = $1
      `, [transactionId]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.json({
        success: true,
        data: { transaction: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'getTransactionDetails', transactionId: req.params.transactionId });
      res.status(500).json({ success: false, message: 'Failed to fetch transaction details' });
    }
  },

  getAllAgents: async (req, res) => {
    try {
      const { page = 1, limit = 20, verification_status } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      let whereClause = 'WHERE 1=1';
      let queryParams = [];
      let paramCount = 1;

      if (verification_status) {
        whereClause += ` AND verification_status = $${paramCount}`;
        queryParams.push(verification_status);
        paramCount++;
      }

      const result = await query(`
        SELECT a.*, u.email, u.phone
        FROM agents a
        JOIN users u ON a.user_id = u.id
        ${whereClause}
        ORDER BY a.created_at DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `, [...queryParams, parseInt(limit), offset]);

      res.json({
        success: true,
        data: {
          agents: result.rows
        }
      });
    } catch (error) {
      logError(error, { context: 'getAllAgents' });
      res.status(500).json({ success: false, message: 'Failed to fetch agents' });
    }
  },

  getAgentDetails: async (req, res) => {
    try {
      const { agentId } = req.params;
      
      const result = await query(`
        SELECT a.*, u.email, u.phone
        FROM agents a
        JOIN users u ON a.user_id = u.id
        WHERE a.id = $1
      `, [agentId]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Agent not found'
        });
      }

      res.json({
        success: true,
        data: { agent: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'getAgentDetails', agentId: req.params.agentId });
      res.status(500).json({ success: false, message: 'Failed to fetch agent details' });
    }
  },

  verifyAgent: async (req, res) => {
    try {
      const { agentId } = req.params;
      const { verification_status, notes } = req.body;

      await query(`
        UPDATE agents 
        SET verification_status = $1 
        WHERE id = $2
      `, [verification_status, agentId]);

      logComplianceEvent('agent_verification_updated', null, {
        agent_id: agentId,
        admin_id: req.userId,
        new_status: verification_status,
        notes
      });

      res.json({
        success: true,
        message: 'Agent verification status updated successfully'
      });
    } catch (error) {
      logError(error, { context: 'verifyAgent', agentId: req.params.agentId });
      res.status(500).json({ success: false, message: 'Failed to update agent verification' });
    }
  },

  getComplianceReports: async (req, res) => {
    try {
      const { report_type, start_date, end_date } = req.query;
      
      const result = await query(`
        SELECT * FROM regulatory_reports
        WHERE report_type = $1 AND report_period_start >= $2 AND report_period_end <= $3
        ORDER BY created_at DESC
        LIMIT 20
      `, [report_type, start_date, end_date]);

      res.json({
        success: true,
        data: { reports: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getComplianceReports' });
      res.status(500).json({ success: false, message: 'Failed to fetch compliance reports' });
    }
  },

  generateComplianceReport: async (req, res) => {
    try {
      const { report_type, period_start, period_end } = req.body;

      // Generate compliance data based on report type
      const reportData = await generateReportData(report_type, period_start, period_end);

      const result = await query(`
        INSERT INTO regulatory_reports (report_type, report_period_start, report_period_end, report_data, status)
        VALUES ($1, $2, $3, $4, 'generated')
        RETURNING *
      `, [report_type, period_start, period_end, JSON.stringify(reportData)]);

      logComplianceEvent('compliance_report_generated', null, {
        report_id: result.rows[0].id,
        report_type,
        period_start,
        period_end,
        admin_id: req.userId
      });

      res.status(201).json({
        success: true,
        message: 'Compliance report generated successfully',
        data: { report: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'generateComplianceReport' });
      res.status(500).json({ success: false, message: 'Failed to generate compliance report' });
    }
  },

  getAnalyticsOverview: async (req, res) => {
    try {
      // Get comprehensive analytics data
      const result = await query(`
        SELECT 
          'users' as metric_type,
          COUNT(*) as total_count,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as last_30_days
        FROM users
        UNION ALL
        SELECT 
          'transactions' as metric_type,
          COUNT(*) as total_count,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as last_30_days
        FROM transactions
        UNION ALL
        SELECT 
          'agents' as metric_type,
          COUNT(*) as total_count,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as last_30_days
        FROM agents
      `);

      res.json({
        success: true,
        data: { analytics: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getAnalyticsOverview' });
      res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
    }
  },

  getSystemSettings: async (req, res) => {
    try {
      const result = await query(`
        SELECT setting_key, setting_value, description 
        FROM system_settings 
        WHERE is_public = true
      `);

      res.json({
        success: true,
        data: { settings: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getSystemSettings' });
      res.status(500).json({ success: false, message: 'Failed to fetch system settings' });
    }
  },

  updateSystemSettings: async (req, res) => {
    try {
      const { settings } = req.body;

      for (const [key, value] of Object.entries(settings)) {
        await query(`
          UPDATE system_settings 
          SET setting_value = $1, updated_by = $2 
          WHERE setting_key = $3
        `, [JSON.stringify(value), req.userId, key]);
      }

      res.json({
        success: true,
        message: 'System settings updated successfully'
      });
    } catch (error) {
      logError(error, { context: 'updateSystemSettings' });
      res.status(500).json({ success: false, message: 'Failed to update system settings' });
    }
  },

  toggleMaintenanceMode: async (req, res) => {
    try {
      const { enabled, message } = req.body;

      await query(`
        UPDATE system_settings 
        SET setting_value = $1 
        WHERE setting_key = 'maintenance_mode'
      `, [JSON.stringify({ enabled, message, updated_by: req.userId })]);

      res.json({
        success: true,
        message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'}`
      });
    } catch (error) {
      logError(error, { context: 'toggleMaintenanceMode' });
      res.status(500).json({ success: false, message: 'Failed to toggle maintenance mode' });
    }
  }
};

const generateReportData = async (reportType, startDate, endDate) => {
  // This would generate actual compliance data based on report type
  return {
    report_type: reportType,
    period: { start: startDate, end: endDate },
    generated_at: new Date().toISOString(),
    data: {}
  };
};

module.exports = adminController;