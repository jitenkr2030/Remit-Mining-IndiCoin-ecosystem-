const { query } = require('../config/database');
const { logError } = require('../utils/logger');

// Agent Controller Placeholder
const agentController = {
  findNearbyAgents: async (req, res) => {
    try {
      const { latitude, longitude, radius = 5000, limit = 10 } = req.query;

      // Calculate distance using Haversine formula
      const result = await query(`
        SELECT 
          id, agent_code, agent_name, business_name, business_type,
          latitude, longitude, address, services_offered,
          working_hours, commission_rates, total_transactions,
          average_rating, is_active, verification_status,
          (
            6371 * acos(
              cos(radians($1)) * cos(radians(latitude)) * 
              cos(radians(longitude) - radians($2)) + 
              sin(radians($1)) * sin(radians(latitude))
            )
          ) as distance
        FROM agents 
        WHERE is_active = true 
        AND verification_status = 'verified'
        HAVING (
          6371 * acos(
            cos(radians($1)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(latitude))
          )
        ) <= $3
        ORDER BY distance
        LIMIT $4
      `, [latitude, longitude, radius, limit]);

      res.json({
        success: true,
        data: {
          agents: result.rows.map(agent => ({
            ...agent,
            distance: parseFloat(agent.distance).toFixed(2)
          })),
          search_params: {
            latitude,
            longitude,
            radius,
            limit
          }
        }
      });
    } catch (error) {
      logError(error, { context: 'findNearbyAgents', query: req.query });
      res.status(500).json({ success: false, message: 'Failed to find nearby agents' });
    }
  },

  getAgentDetails: async (req, res) => {
    try {
      const { agentId } = req.params;
      
      const result = await query(`
        SELECT * FROM agents WHERE id = $1 AND is_active = true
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

  reviewAgent: async (req, res) => {
    try {
      const userId = req.userId;
      const { agent_id, rating, review_text, review_aspect } = req.body;

      const result = await query(`
        INSERT INTO agent_reviews (agent_id, user_id, rating, review_text, review_aspect)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [agent_id, userId, rating, review_text, review_aspect]);

      res.status(201).json({
        success: true,
        message: 'Agent review submitted successfully',
        data: { review: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'reviewAgent', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to submit review' });
    }
  },

  getAgentReviews: async (req, res) => {
    try {
      const { agentId } = req.params;
      
      const result = await query(`
        SELECT ar.*, u.first_name, u.last_name 
        FROM agent_reviews ar
        JOIN users u ON ar.user_id = u.id
        WHERE ar.agent_id = $1
        ORDER BY ar.created_at DESC
        LIMIT 50
      `, [agentId]);

      res.json({
        success: true,
        data: { reviews: result.rows }
      });
    } catch (error) {
      logError(error, { context: 'getAgentReviews', agentId: req.params.agentId });
      res.status(500).json({ success: false, message: 'Failed to fetch reviews' });
    }
  },

  processAgentTransaction: async (req, res) => {
    try {
      const userId = req.userId;
      const { agentId } = req.params;
      const { transaction_type, amount, service_provided } = req.body;

      // Verify agent exists and is active
      const agentResult = await query(`
        SELECT id FROM agents WHERE id = $1 AND is_active = true AND verification_status = 'verified'
      `, [agentId]);

      if (agentResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Agent not found or not verified'
        });
      }

      // Calculate commission
      const commissionRates = await query(`
        SELECT commission_rates FROM agents WHERE id = $1
      `, [agentId]);

      const rates = commissionRates.rows[0]?.commission_rates || {};
      const commissionRate = rates[transaction_type] || 1.0;
      const commissionEarned = (amount * commissionRate) / 100;

      // Create agent transaction record
      const result = await query(`
        INSERT INTO agent_transactions (agent_id, customer_id, transaction_type, amount, commission_earned, service_provided)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [agentId, userId, transaction_type, amount, commissionEarned, service_provided]);

      res.status(201).json({
        success: true,
        message: 'Agent transaction processed successfully',
        data: { transaction: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'processAgentTransaction', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to process transaction' });
    }
  },

  getAgentServices: async (req, res) => {
    try {
      const { agentId } = req.params;
      
      const result = await query(`
        SELECT services_offered, supported_payment_methods, working_hours 
        FROM agents WHERE id = $1
      `, [agentId]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Agent not found'
        });
      }

      res.json({
        success: true,
        data: { services: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'getAgentServices', agentId: req.params.agentId });
      res.status(500).json({ success: false, message: 'Failed to fetch services' });
    }
  },

  registerAgent: async (req, res) => {
    try {
      const userId = req.userId;
      const agentData = req.body;

      // Generate unique agent code
      const agentCode = `AGT${Date.now()}${Math.floor(Math.random() * 1000)}`;

      const result = await query(`
        INSERT INTO agents (user_id, agent_code, ${Object.keys(agentData).join(', ')})
        VALUES ($1, $2, ${Object.keys(agentData).map((_, i) => `$${i + 3}`).join(', ')})
        RETURNING *
      `, [userId, agentCode, ...Object.values(agentData)]);

      res.status(201).json({
        success: true,
        message: 'Agent registration submitted successfully',
        data: { agent: result.rows[0] }
      });
    } catch (error) {
      logError(error, { context: 'registerAgent', userId: req.userId });
      res.status(500).json({ success: false, message: 'Failed to register agent' });
    }
  }
};

module.exports = agentController;