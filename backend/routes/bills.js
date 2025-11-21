const express = require('express');
const router = express.Router();
const { validate, billSchemas } = require('../middleware/validation');
const billController = require('../controllers/billController');

// All routes require authentication
router.get('/categories', billController.getBillCategories);
router.get('/providers/:categoryId', billController.getBillProviders);
router.post('/pay', validate(billSchemas.pay), billController.payBill);
router.post('/autopay', validate(billSchemas.autopay), billController.setupAutopay);
router.get('/history', billController.getBillHistory);
router.get('/autopay/history', billController.getAutopayHistory);
router.delete('/autopay/:autopayId', billController.cancelAutopay);
router.post('/validate/:providerId', billController.validateBill);

module.exports = router;