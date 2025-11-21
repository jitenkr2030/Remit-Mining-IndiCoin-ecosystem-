const express = require('express');
const router = express.Router();
const indicoinController = require('../controllers/indicoinController');

// All routes require authentication
router.get('/balance/:address', indicoinController.getBalance);
router.get('/transactions/:address', indicoinController.getTransactions);
router.post('/send', indicoinController.sendTransaction);
router.post('/create-wallet', indicoinController.createWallet);
router.get('/verify-address/:address', indicoinController.verifyAddress);
router.get('/network/status', indicoinController.getNetworkStatus);
router.get('/blocks/latest', indicoinController.getLatestBlock);
router.post('/estimate-fee', indicoinController.estimateFee);
router.get('/exchange-rates', indicoinController.getExchangeRates);

module.exports = router;