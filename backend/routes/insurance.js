const express = require('express');
const router = express.Router();
const { validate, insuranceSchemas } = require('../middleware/validation');
const insuranceController = require('../controllers/insuranceController');

// All routes require authentication
router.get('/policies', insuranceController.getPolicies);
router.post('/policies', validate(insuranceSchemas.createPolicy), insuranceController.createPolicy);
router.get('/policies/:policyId', insuranceController.getPolicyDetails);
router.post('/claims', validate(insuranceSchemas.createClaim), insuranceController.createClaim);
router.get('/claims', insuranceController.getClaims);
router.get('/premium/:policyId', insuranceController.getPremiumInfo);
router.post('/premium/:policyId/pay', insuranceController.payPremium);
router.get('/providers', insuranceController.getInsuranceProviders);

module.exports = router;