const express = require('express');
const router = express.Router();
const { validate, walletSchemas } = require('../middleware/validation');
const walletController = require('../controllers/walletController');

// All routes require authentication
router.get('/', walletController.getWallets);
router.post('/', validate(walletSchemas.createWallet), walletController.createWallet);
router.get('/:walletId', walletController.getWalletDetails);
router.get('/:walletId/balance', walletController.getWalletBalance);
router.post('/:walletId/auto-split', walletController.updateAutoSplit);
router.post('/:walletId/freeze', walletController.toggleWalletFreeze);
router.post('/transfer', validate(walletSchemas.transfer), walletController.transferFunds);

module.exports = router;