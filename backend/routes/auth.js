const express = require('express');
const router = express.Router();
const { validate, userSchemas } = require('../middleware/validation');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.post('/register', validate(userSchemas.register), authController.register);
router.post('/login', validate(userSchemas.login), authController.login);
router.post('/send-otp', validate({ phone: userSchemas.register.extract('phone') }), authController.sendOTPVerification);
router.post('/verify-otp', authController.verifyOTP);
router.post('/refresh-token', authController.refreshToken);

// Protected routes
router.use(authenticateToken);

router.post('/kyc-update', validate(userSchemas.kycUpdate), authController.updateKYC);
router.post('/logout', authController.logout);

module.exports = router;