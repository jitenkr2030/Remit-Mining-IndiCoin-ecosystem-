const express = require('express');
const router = express.Router();
const { validate, agentSchemas } = require('../middleware/validation');
const agentController = require('../controllers/agentController');

// All routes require authentication
router.get('/nearby', validate(agentSchemas.findNearby, 'query'), agentController.findNearbyAgents);
router.get('/:agentId', agentController.getAgentDetails);
router.post('/reviews', agentController.reviewAgent);
router.get('/:agentId/reviews', agentController.getAgentReviews);
router.post('/:agentId/transaction', agentController.processAgentTransaction);
router.get('/:agentId/services', agentController.getAgentServices);
router.post('/register', agentController.registerAgent);

module.exports = router;