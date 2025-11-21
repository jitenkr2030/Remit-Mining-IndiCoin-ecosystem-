const express = require('express');
const router = express.Router();
const { validate } = require('../middleware/validation');
const { requireRole, requireKYC } = require('../middleware/auth');
const remitController = require('../controllers/remitController');

// All routes require authentication and KYC verification for remittance
router.use(requireKYC);

// International remittance routes
router.post('/send-international', requireRole('sender'), remitController.sendInternational);
router.post('/send-domestic', requireRole('sender', 'receiver'), remitController.sendDomestic);
router.post('/calculate-fees', remitController.calculateFees);
router.get('/exchange-rates', remitController.getExchangeRates);
router.post('/lock-rate', remitController.lockExchangeRate);
router.get('/track/:remittanceId', remitController.trackRemittance);

// KYC and compliance
router.post('/kyc-upload', remitController.uploadKYCDocuments);
router.get('/compliance-status', remitController.getComplianceStatus);
router.post('/source-of-funds', remitController.updateSourceOfFunds);

// Recurring transfers
router.post('/setup-recurring', remitController.setupRecurringTransfer);
router.get('/recurring-transfers', remitController.getRecurringTransfers);
router.put('/recurring-transfers/:id', remitController.updateRecurringTransfer);
router.delete('/recurring-transfers/:id', remitController.cancelRecurringTransfer);

// Beneficiary management
router.get('/beneficiaries/verified', remitController.getVerifiedBeneficiaries);
router.post('/beneficiaries/verify', remitController.verifyBeneficiary);

module.exports = router;