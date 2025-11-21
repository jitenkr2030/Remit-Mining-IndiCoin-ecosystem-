const express = require('express');
const router = express.Router();
const { validate, transactionSchemas } = require('../middleware/validation');
const transactionController = require('../controllers/transactionController');

// All routes require authentication
router.get('/', validate({ query: transactionSchemas.query }, 'query'), transactionController.getTransactions);
router.post('/', validate(transactionSchemas.create), transactionController.createTransaction);
router.get('/:transactionId', transactionController.getTransactionDetails);
router.get('/:transactionId/receipt', transactionController.generateReceipt);
router.get('/:transactionId/status', transactionController.getTransactionStatus);

// Transaction search and filtering
router.get('/search/advanced', transactionController.advancedSearch);
router.get('/analytics/summary', transactionController.getTransactionAnalytics);
router.get('/analytics/export', transactionController.exportTransactions);

module.exports = router;