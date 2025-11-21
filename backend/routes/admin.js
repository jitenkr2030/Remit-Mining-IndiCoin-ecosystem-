const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Admin only routes
router.use(requireRole('admin', 'super_admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.get('/users/:userId', adminController.getUserDetails);
router.put('/users/:userId/status', adminController.updateUserStatus);
router.get('/transactions', adminController.getAllTransactions);
router.get('/transactions/:transactionId', adminController.getTransactionDetails);
router.get('/agents', adminController.getAllAgents);
router.get('/agents/:agentId', adminController.getAgentDetails);
router.put('/agents/:agentId/verify', adminController.verifyAgent);
router.get('/compliance/reports', adminController.getComplianceReports);
router.post('/compliance/reports', adminController.generateComplianceReport);
router.get('/analytics/overview', adminController.getAnalyticsOverview);
router.get('/settings', adminController.getSystemSettings);
router.put('/settings', adminController.updateSystemSettings);
router.post('/maintenance', adminController.toggleMaintenanceMode);

module.exports = router;