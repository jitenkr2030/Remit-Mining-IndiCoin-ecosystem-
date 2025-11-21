const express = require('express');
const router = express.Router();
const { validate, userSchemas } = require('../middleware/validation');
const userController = require('../controllers/userController');

// All routes require authentication
router.get('/profile', userController.getProfile);
router.put('/profile', validate(userSchemas.updateProfile), userController.updateProfile);
router.post('/change-password', userController.changePassword);
router.post('/update-pin', userController.updatePIN);
router.post('/verify-pin', userController.verifyPIN);
router.get('/dashboard', userController.getDashboard);
router.get('/settings', userController.getSettings);
router.put('/settings', userController.updateSettings);

// Beneficiaries
router.get('/beneficiaries', userController.getBeneficiaries);
router.post('/beneficiaries', userController.addBeneficiary);
router.delete('/beneficiaries/:beneficiaryId', userController.deleteBeneficiary);

module.exports = router;